import threading
import time
from datetime import datetime, timezone, timedelta
import requests
from config.dbconfig import db
from flask_mail import Mail, Message
from models.post_model import save_post

scheduled_posts = db['scheduled']
FB_API_VERSION = 'v18.0'
mail_instance = None

def set_mail_instance(mail):
    global mail_instance
    mail_instance = mail

def run_scheduler():
    def job():
        while True:
            # Align with Pakistan Standard Time (UTC+5)
            now_utc = datetime.now(timezone.utc)
            now_pakistan = now_utc + timedelta(hours=5)
            print(f"\n[INFO] Scheduler checking posts at {now_pakistan.strftime('%Y-%m-%d %H:%M:%S %Z')}")

            # Plan expiry check (at midnight PKT)
            if now_pakistan.hour == 0 and now_pakistan.minute < 5:
                check_expiring_plans()

            # Use UTC for DB timestamps but align to PKT logic
            pending = list(scheduled_posts.find({
                "status": "pending",
                "scheduled_time": {"$lte": now_utc}
            }))

            print(f"[INFO] Found {len(pending)} pending post(s)")

            for post in pending:
                try:
                    destination_id = post.get("destination_id")
                    message = post.get("message")
                    image_url = post.get("image_url")
                    email = post.get("email")
                    pages = post.get("pages", [])
                    instagrams = post.get("instagram_accounts", [])

                    page_map = {p['id']: p for p in pages}
                    ig_map = {ig['id']: ig for ig in instagrams}

                    platform = "unknown"
                    result = {}

                    # ----- Facebook Page Post -----
                    if destination_id in page_map:
                        platform = "facebook"
                        page = page_map[destination_id]

                        if image_url:
                            post_url = f"https://graph.facebook.com/{FB_API_VERSION}/{destination_id[5:]}/photos"
                            resp = requests.post(post_url, data={
                                'url': image_url,
                                'message': message,
                                'access_token': page['access_token']
                            })
                        else:
                            post_url = f"https://graph.facebook.com/{FB_API_VERSION}/{destination_id[5:]}/feed"
                            resp = requests.post(post_url, data={
                                'message': message,
                                'access_token': page['access_token']
                            })

                        result = resp.json()

                    # ----- Instagram Post -----
                    elif destination_id in ig_map:
                        platform = "instagram"
                        ig = ig_map[destination_id]

                        creation_url = f"https://graph.facebook.com/{FB_API_VERSION}/{destination_id[3:]}/media"
                        creation_resp = requests.post(creation_url, data={
                            'image_url': image_url,
                            'caption': message,
                            'access_token': ig['access_token']
                        }).json()

                        if 'id' not in creation_resp:
                            raise Exception(f"Failed to create IG media: {creation_resp}")

                        publish_url = f"https://graph.facebook.com/{FB_API_VERSION}/{destination_id[3:]}/media_publish"
                        publish_resp = requests.post(publish_url, data={
                            'creation_id': creation_resp['id'],
                            'access_token': ig['access_token']
                        })

                        result = publish_resp.json()

                    else:
                        raise Exception("Destination ID not found in provided pages or Instagram accounts")

                    if 'error' in result:
                        raise Exception(result['error']['message'])

                    # Mark post as posted
                    scheduled_posts.update_one(
                        {"_id": post["_id"]},
                        {"$set": {"status": "posted", "posted_at": datetime.utcnow()}}
                    )

                    # Save to post history
                    post_data = {
                        "destination_id": destination_id,
                        "message": message,
                        "image_url": image_url,
                        "platform": platform,
                        "email": email,
                        "original_scheduled_id": str(post["_id"]),
                        "scheduled_time": post.get("scheduled_time"),
                        "posted_from_scheduler": True
                    }

                    post_id = save_post(post_data)
                    print(f"[SUCCESS] Posted scheduled post for {email} to {destination_id}. Saved as post ID: {post_id}")

                except Exception as e:
                    scheduled_posts.update_one(
                        {"_id": post["_id"]},
                        {"$set": {
                            "status": "failed",
                            "error": str(e),
                            "failed_at": datetime.utcnow()
                        }}
                    )
                    print(f"[ERROR] Failed to post for {post.get('email', 'unknown')}: {e}")

            time.sleep(60)  # Wait 1 minute before next check

    t = threading.Thread(target=job, daemon=True)
    t.start()



def check_expiring_plans():
    """Send email notifications for plans expiring tomorrow."""
    if not mail_instance:
        print("[ERROR] Mail instance not set. Cannot send expiry notifications.")
        return

    client = db.client
    payments_collection = client['elevate']['payments']
    users_collection = client['elevate']['users']

    tomorrow_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0) + timedelta(days=1)
    tomorrow_end = tomorrow_start + timedelta(days=1)

    expiring_plans = list(payments_collection.find({
        "expiry_date": {"$gte": tomorrow_start, "$lt": tomorrow_end},
        "payment_status": "paid"
    }))

    print(f"[INFO] Found {len(expiring_plans)} plan(s) expiring tomorrow")

    for plan in expiring_plans:
        email = plan.get("email")
        user = users_collection.find_one({"businessEmail": email})

        if not user:
            print(f"[WARNING] No user found for {email}")
            continue

        name = user.get("yourName", "Customer")
        business = user.get("businessName", "Your Business")
        expiry = plan["expiry_date"].strftime("%B %d, %Y")

        subject = "Your Elevate Social Plan Expires Tomorrow"
        body = f"""Dear {name},

This is a reminder that your Elevate Social plan for {business} will expire on {expiry}.

To avoid disruption in scheduled posting, renew your plan at:
http://localhost:5173/plan

Plan Summary:
- Expiry: {expiry}
- Posts Allowed: {plan.get("num_posts")}
- Posts Used: {plan.get("posts_used", 0)}

Thank you,
Elevate Social Team
"""

        try:
            msg = Message(subject=subject, recipients=[email], body=body, sender="shanwaqarfarooq982@gmail.com")
            mail_instance.send(msg)
            print(f"[SUCCESS] Sent expiry reminder to {email}")
        except Exception as e:
            print(f"[ERROR] Email failed for {email}: {e}")
