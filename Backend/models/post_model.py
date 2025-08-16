# models/post_model.py
from config.dbconfig import db
from datetime import datetime
from bson.objectid import ObjectId

posts_collection = db["post2"]

def save_post(data):
    post_data = {
        "destination_id": data["destination_id"],
        "message": data["message"],
        "image_url": data.get("image_url", ""),
        "platform": data.get("platform", "unknown"),
        "posted_at": datetime.utcnow(),
        "email": data.get("email", "unknown")
    }
    result = posts_collection.insert_one(post_data)
    return str(result.inserted_id)

def get_all_posts():
    return [serialize_post(post) for post in posts_collection.find()]

def get_posts_by_email(email):
    return [serialize_post(post) for post in posts_collection.find({"email": email})]

def get_post_by_id(post_id):
    post = posts_collection.find_one({"_id": ObjectId(post_id)})
    return serialize_post(post) if post else None

def update_post(post_id, data):
    update_data = {
        "destination_id": data["destination_id"],
        "message": data["message"],
        "image_url": data.get("image_url", ""),
        "platform": data.get("platform", "unknown"),
        "updated_at": datetime.utcnow(),
        "email": data.get("email", "unknown")
    }
    result = posts_collection.update_one({"_id": ObjectId(post_id)}, {"$set": update_data})
    return result.modified_count > 0

def delete_post(post_id):
    result = posts_collection.delete_one({"_id": ObjectId(post_id)})
    return result.deleted_count > 0

def serialize_post(post):
    return {
        "id": str(post["_id"]),
        "destination_id": post["destination_id"],
        "message": post["message"],
        "image_url": post.get("image_url", ""),
        "platform": post.get("platform", "unknown"),
        "posted_at": post.get("posted_at"),
        "updated_at": post.get("updated_at"),
        "email": post.get("email", "unknown")
    }
