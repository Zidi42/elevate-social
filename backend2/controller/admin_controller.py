from flask import request, jsonify
import bcrypt
import jwt
import datetime
from models.user_model import users_collection
from config.dbconfig import SECRET_KEY

# Admin Login
def admin_login():
    data = request.json
    
    if not data or not data.get("email") or not data.get("password"):
        return jsonify({"error": "Email and password are required"}), 400
    
    # Find admin user by email
    admin_user = users_collection.find_one({
        "businessEmail": data["email"],
        "role": "admin"
    })
    
    if not admin_user:
        return jsonify({"error": "Invalid credentials"}), 401
    
    # Verify password
    if bcrypt.checkpw(data["password"].encode("utf-8"), admin_user["password"].encode("utf-8")):
        # Generate JWT token
        token = jwt.encode({
            "id": str(admin_user["_id"]),
            "role": admin_user["role"],
            "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=3)
        }, SECRET_KEY)
        
        return jsonify({
            "message": "Admin login successful",
            "token": token,
            "user": {
                "id": str(admin_user["_id"]),
                "email": admin_user.get("businessEmail", ""),
                "role": admin_user.get("role", "")
            }
        }), 200
    
    return jsonify({"error": "Invalid credentials"}), 401

# Check if user is admin
def admin_required(f):
    def decorated(*args, **kwargs):
        auth_header = request.headers.get("Authorization")
        
        if not auth_header or not auth_header.startswith("Bearer "):
            return jsonify({"error": "Authentication required"}), 401
        
        token = auth_header.split(" ")[1]
        
        try:
            decoded_token = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
            
            # Check if user has admin role
            if decoded_token.get("role") != "admin":
                return jsonify({"error": "Admin access required"}), 403
                
            return f(*args, **kwargs)
        except jwt.ExpiredSignatureError:
            return jsonify({"error": "Token expired"}), 401
        except jwt.InvalidTokenError:
            return jsonify({"error": "Invalid token"}), 401
    
    return decorated

# Create admin user (for initial setup)
def create_admin():
    data = request.json
    
    if not data or not data.get("email") or not data.get("password"):
        return jsonify({"error": "Email and password are required"}), 400
    
    # Check if admin already exists
    existing_admin = users_collection.find_one({"role": "admin"})
    if existing_admin:
        return jsonify({"error": "Admin user already exists"}), 400
    
    # Hash password
    hashed_password = bcrypt.hashpw(data["password"].encode("utf-8"), bcrypt.gensalt())
    
    # Create admin user
    admin_data = {
        "businessName": "Admin",
        "businessCategory": "Administration",
        "businessOwner": "System",
        "businessSize": "N/A",
        "businessSince": "N/A",
        "yourName": data.get("name", "Admin"),
        "yourRole": "Administrator",
        "contactNumber": data.get("phone", "N/A"),
        "businessEmail": data["email"],
        "businessLocation": "N/A",
        "password": hashed_password.decode("utf-8"),
        "status": "active",
        "role": "admin",
        "created_at": datetime.datetime.utcnow(),
    }
    
    try:
        result = users_collection.insert_one(admin_data)
        return jsonify({"message": "Admin user created successfully", "id": str(result.inserted_id)}), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500