from pymongo import MongoClient
from datetime import datetime, timedelta
from bson.objectid import ObjectId

# Connect to MongoDB
client = MongoClient('mongodb://localhost:27017/')
db = client['testdb']  # Replace with your database name
payment_collection = db['payments']
plans_collection = db['plans']

# Function to insert a plan
def insert_plan(name, numberOfPosts, duration, price):
    try:
        plan_data = {
            "name": name,
            "numberOfPosts": numberOfPosts,
            "duration": duration,
            "price": price
        }
        result = plans_collection.insert_one(plan_data)
        print(f"Plan inserted with ID: {result.inserted_id}")
        return result.inserted_id
    except Exception as e:
        print(f"Error inserting plan: {e}")
        return None

# Function to insert a payment record
def insert_payment(email, amount, payment_status, plan_id):
    try:
        # Fetch the plan details
        plan = plans_collection.find_one({"_id": ObjectId(plan_id)})
        if not plan:
            raise ValueError("Plan not found")

        # Calculate expiry date (1 week from now)
        activation_date = datetime.utcnow()
        expiry_date = activation_date + timedelta(weeks=1)

        payment_data = {
            "email": email,
            "amount": amount,
            "payment_status": payment_status,
            "payment_date": activation_date,
            "plan_id": ObjectId(plan_id),
            "activation_date": activation_date,
            "expiry_date": expiry_date,
            "posts_used": 0  # Initialize posts used to 0
        }

        # Insert the payment data into the collection
        result = payment_collection.insert_one(payment_data)
        print(f"Payment inserted with ID: {result.inserted_id}")
        return result.inserted_id
    except Exception as e:
        print(f"Error inserting payment: {e}")
        return None

# Function to check plan validity
def check_plan_validity(email):
    try:
        # Find the latest active plan for the user
        active_plan = payment_collection.find_one({
            "email": email,
            "payment_status": "paid",
            "expiry_date": {"$gt": datetime.utcnow()}  # Plan is not expired
        })

        if not active_plan:
            return {"valid": False, "message": "No active plan found"}

        # Check if the user has posts remaining
        if active_plan["posts_used"] >= active_plan["numberOfPosts"]:
            return {"valid": False, "message": "Post limit reached"}

        return {"valid": True, "message": "Plan is active", "plan": active_plan}
    except Exception as e:
        print(f"Error checking plan validity: {e}")
        return {"valid": False, "message": "Error checking plan validity"}