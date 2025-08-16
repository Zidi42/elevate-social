# product_model.py (updated)
from datetime import datetime
from bson import ObjectId
from config.dbconfig import db

products_collection = db["product"]

def create_products_collection():
    try:
        db.create_collection("product", validator={
            "$jsonSchema": {
                "bsonType": "object",
                "required": ["name", "price", "description", "owner_email", "created_at", "category"],
                "properties": {
                    "name": {"bsonType": "string"},
                    "price": {"bsonType": "double", "minimum": 0},
                    "description": {"bsonType": "string"},
                    "image": {"bsonType": "string"},
                    "secondary_image": {"bsonType": "string"},  # Added secondary_image field
                    "owner_email": {"bsonType": "string", "pattern": "^.+@.+\\..+$"},
                    "created_at": {"bsonType": "date"},
                    "category": {"bsonType": "string"},
                    "subcategory": {"bsonType": "string"},  # Added subcategory field
                    # Category-specific fields
                    "brand": {"bsonType": "string"},
                    "size": {"bsonType": "string"},
                    "color": {"bsonType": "string"},
                    "material": {"bsonType": "string"},
                    "ingredients": {"bsonType": "string"},
                    "dietary": {"bsonType": "string"},
                    "model": {"bsonType": "string"},
                    "dimensions": {"bsonType": "string"}
                }
            }
        })
    except Exception:
        pass

create_products_collection()

# Update get_all_products to support subcategory filtering
def get_all_products(email, category=None, subcategory=None):
    query = {"owner_email": email}
    if category:
        query["category"] = category
    if subcategory:
        query["subcategory"] = subcategory
    
    products = list(products_collection.find(query))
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
        # Set default category if not provided
        if "category" not in product_data:
            product_data["category"] = "General"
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