from pymongo import MongoClient
from bson.objectid import ObjectId

client = MongoClient('mongodb://localhost:27017/')
db = client.testdb
business_collection = db.businesses

# Get all businesses
def get_all_businesses():
    return list(business_collection.find())

# Get business by status
def get_by_status(status):
    return list(business_collection.find({"status": status}))

# Update business status (Approve/Reject)
def update_business_status(business_id, status):
    return business_collection.update_one(
        {"_id": ObjectId(business_id)}, {"$set": {"status": status}}
    )

# Delete business
def delete_business(business_id):
    return business_collection.delete_one({"_id": ObjectId(business_id)})
