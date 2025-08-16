from config.dbconfig import db

users_collection = db["user"]

def create_users_collection():
    try:
        db.create_collection("user", validator={
            "$jsonSchema": {
                "bsonType": "object",
                "required": [
                    "businessName", "businessCategory", "businessOwner", "businessSize", 
                    "businessSince", "yourName", "yourRole", "contactNumber", "businessEmail", 
                    "businessLocation", "password", "status", "media"
                ],
                "properties": {
                    "businessName": {"bsonType": "string"},
                    "businessCategory": {"bsonType": "string"},
                    "businessOwner": {"bsonType": "string"},
                    "businessSize": {"bsonType": "string"},
                    "businessSince": {"bsonType": "string"},
                    "yourName": {"bsonType": "string"},
                    "yourRole": {"bsonType": "string"},
                    "contactNumber": {"bsonType": "string"},
                    "businessEmail": {"bsonType": "string", "pattern": "^.+@.+\\..+$"},
                    "businessLocation": {"bsonType": "string"},
                    "password": {"bsonType": "string"},
                    "status": {"bsonType": "string"},
                    "role": {"bsonType": "string", "enum": ["user", "admin"]},
                    "created_at": {"bsonType": "date"},
                    "media": {"bsonType": "string"},
                    "documents": {"bsonType": "array", "items": {"bsonType": "string"}},
                    "businessLink": {"bsonType": "string"},
                    "feedback": {"bsonType": "string"}
                }
            }
        })
        print("Users collection created successfully!")
    except Exception as e:
        print("Users collection already exists:", e)
