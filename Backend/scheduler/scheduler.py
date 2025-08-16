from config.dbconfig import db
from datetime import datetime, timezone
import time
import threading
import requests

scheduled_posts = db['scheduled']


def post_to_facebook(destination_id, message, access_token):
    # Facebook API expects just the page ID, not "page_" prefix
    if destination_id.startswith("page_"):
        destination_id = destination_id[len("page_"):]
    
    url = f"https://graph.facebook.com/v18.0/{destination_id}/feed"
    payload = {
        "message": message,
        "access_token": access_token
    }

    print(f"[DEBUG] Posting to: {url}")
    print(f"[DEBUG] Payload: {payload}")

    response = requests.post(url, data=payload)
    if response.status_code != 200:
        print(f"[ERROR] Response: {response.text}")
    response.raise_for_status()
    print(f"[SUCCESS] Facebook post sent (status {response.status_code})")

def run_scheduler():
    def job():
        while True:
            now = datetime.utcnow().replace(tzinfo=timezone.utc)
            print(f"\n[INFO] Scheduler checking posts at {now.astimezone().strftime('%Y-%m-%d %H:%M:%S %Z')}")

            pending = list(scheduled_posts.find({
                "status": "pending",
                "scheduled_time": {"$lte": now}
            }))
            print(f"[INFO] Found {len(pending)} pending post(s)")

            for post in pending:
                # Get user document from users collection by email
                user = scheduled_posts.find_one({"email": post["email"]})
                if not user or "access_token" not in user:
                    print(f"[WARNING] Skipping post for {post['email']}: no user or token")
                    continue
                print(user["access_token"])
                try:
                    post_to_facebook(
                        post["destination_id"],
                        post["message"],
                        user["access_token"]
                    )
                    scheduled_posts.update_one(
                        {"_id": post["_id"]},
                        {"$set": {"status": "posted", "posted_at": datetime.utcnow()}}
                    )
                    print(f"[SUCCESS] Posted scheduled post for {post['email']}")

                except Exception as e:
                    scheduled_posts.update_one(
                        {"_id": post["_id"]},
                        {"$set": {"status": "failed", "error": str(e), "failed_at": datetime.utcnow()}}
                    )
                    print(f"[ERROR] Failed to post for {post['email']}: {e}")

            time.sleep(60)

    t = threading.Thread(target=job, daemon=True)
    t.start()
