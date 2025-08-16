# product_model.py (updated)
from datetime import datetime
from bson import ObjectId
from config.dbconfig import db

products_collection = db["product"]

def create_products_collection():
    try:
        db.create_collection("product1", validator={
            "$jsonSchema": {
                "bsonType": "object",
                "required": ["name", "price", "description", "owner_email", "created_at"],
                "properties": {
                    "name": {"bsonType": "string"},
                    "price": {"bsonType": "double", "minimum": 0},
                    "description": {"bsonType": "string"},
                    "image": {"bsonType": "string"},
                    "owner_email": {"bsonType": "string", "pattern": "^.+@.+\\..+$"},
                    "created_at": {"bsonType": "date"}
                }
            }
        })
    except Exception:
        pass

create_products_collection()

def get_all_products(email):
    products = list(products_collection.find({"owner_email": email}))
    for product in products:
        product["_id"] = str(product["_id"])
    return products

def get_product_by_id(product_id, email):
    try:
        product = products_collection.find_one({"_id": ObjectId(product_id), "owner_email": email})
        if product:
            product["_id"] = str(product["_id"])
        return product
    except:
        return None

def insert_product(product_data):
    try:
        product_data["created_at"] = datetime.utcnow()
        result = products_collection.insert_one(product_data)
        return str(result.inserted_id)
    except:
        return None

def update_product_by_id(product_id, data, email):
    try:
        result = products_collection.update_one(
            {"_id": ObjectId(product_id), "owner_email": email},
            {"$set": data}
        )
        return result.modified_count > 0
    except:
        return False

def delete_product_by_id(product_id, email):
    try:
        result = products_collection.delete_one({"_id": ObjectId(product_id), "owner_email": email})
        return result.deleted_count > 0
    except:
        return False