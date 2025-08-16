from pymongo import MongoClient  # type: ignore
from bson import ObjectId  # type: ignore # Import ObjectId for correct ID handling

# Establish connection to MongoDB
client = MongoClient('mongodb://localhost:27017/elevate')
db = client.elevate
plans_collection = db.plans  # Collection name is 'plans'

# Insert marketing plan data into the database
def insert_plan(data):
    result = plans_collection.insert_one(data)  # Insert into 'plans' collection
    return result  # Return result (to access inserted_id in controller)

# Retrieve all plans
def get_all_plans():
    return list(plans_collection.find())  # Retrieve from 'plans' collection

# Retrieve a plan by its custom ID (e.g., '_id')
def get_plan_by_id(plan_id):
    try:
        # Ensure plan_id is converted to ObjectId if necessary
        plan_id = ObjectId(plan_id) if isinstance(plan_id, str) else plan_id
        return plans_collection.find_one({'_id': plan_id})  # Query by '_id'
    except Exception as e:
        print(f"Error fetching plan by ID: {e}")
        return None  # In case of invalid ObjectId format

# Update a plan by its custom ID
def update_plan(plan_id, data):
    try:
        # Ensure plan_id is converted to ObjectId
        plan_id = ObjectId(plan_id) if isinstance(plan_id, str) else plan_id
        result = plans_collection.update_one({'_id': plan_id}, {'$set': data})
        return result.modified_count  # Returns the number of documents modified
    except Exception as e:
        print(f"Error updating plan: {e}")
        return 0  # Return 0 if an error occurs

# Delete a plan by its custom ID
def delete_plan(plan_id):
    try:
        # Ensure plan_id is converted to ObjectId
        plan_id = ObjectId(plan_id) if isinstance(plan_id, str) else plan_id
        result = plans_collection.delete_one({'_id': plan_id})  # Use '_id' instead of 'plan_id'
        return result.deleted_count  # Returns the number of documents deleted
    except Exception as e:
        print(f"Error deleting plan: {e}")
        return 0  # Return 0 if an error occurs
