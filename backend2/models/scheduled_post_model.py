from datetime import datetime
from bson import ObjectId
from config.dbconfig import db
from dateutil.parser import parse # type: ignore

scheduled_posts = db['scheduled_posts']

def create_scheduled_post(data):
    scheduled_time = data["scheduled_time"]
    if isinstance(scheduled_time, str):
        scheduled_time = parse(scheduled_time)

    post = {
        "destination_id": data["destination_id"],
        "message": data["message"],
        "image_url": data.get("image_url", ""),
        "platform": "Instagram" if data["destination_id"].startswith("ig") else "Facebook",
        "scheduled_time": scheduled_time,
        "email": data.get("email"),
        "pages": data.get("pages", []),
        "instagram_accounts": data.get("instagram_accounts", []),
        "status": "scheduled",
        "created_at": datetime.utcnow()
    }
    result = scheduled_posts.insert_one(post)
    return str(result.inserted_id)

def get_due_posts():
    now = datetime.utcnow()
    return list(scheduled_posts.find({
        "status": "scheduled",
        "scheduled_time": { "$lte": now }
    }))

def mark_post_as(post_id, status):
    scheduled_posts.update_one(
        {"_id": ObjectId(post_id)},
        {"$set": {"status": status}}
    )
