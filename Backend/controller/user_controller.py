import os
import uuid
import bcrypt  # type: ignore
import jwt  # type: ignore
import datetime  # type: ignore
from flask import request, jsonify  # type: ignore
from werkzeug.utils import secure_filename  # type: ignore
from bson import ObjectId  # type: ignore
from models.user_model import users_collection
from config.dbconfig import SECRET_KEY, UPLOAD_FOLDER, ALLOWED_EXTENSIONS

# Validate password strength
def validate_password(password):
    return (
        len(password) >= 8 and
        any(char.isupper() for char in password) and
        any(char.islower() for char in password) and
        any(char.isdigit() for char in password) and
        any(char in "!@#$%^&*()" for char in password)
    )

# Check for allowed file extensions
def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# Authenticate user with token
def authenticate_user():
    auth_header = request.headers.get("Authorization")
    print("Authorization Header:", auth_header)

    if not auth_header or not auth_header.startswith("Bearer "):
        return jsonify({"error": "Token required or invalid format"}), 401

    token = auth_header.split(" ")[1]

    try:
        decoded_token = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
        return decoded_token
    except jwt.ExpiredSignatureError:
        return jsonify({"error": "Token expired"}), 401
    except jwt.InvalidTokenError:
        return jsonify({"error": "Invalid token"}), 401

# -------------------------
# User Registration
# -------------------------
def register_user():
    try:
        data = request.form
        file = request.files.get('media')

        required_fields = [
            "businessName", "businessCategory", "businessOwner", "businessSize",
            "businessSince", "yourName", "yourRole", "contactNumber", "businessEmail",
            "businessLocation", "password"
        ]
        if not all(field in data for field in required_fields):
            return jsonify({"error": "Missing required fields"}), 400

        if not file or file.filename == '':
            return jsonify({"error": "Media file is required"}), 400

        if not allowed_file(file.filename):
            return jsonify({"error": "Invalid file type. Allowed formats: " + ", ".join(ALLOWED_EXTENSIONS)}), 400

        filename = secure_filename(file.filename)
        unique_filename = f"{uuid.uuid4().hex}_{filename}"
        file_path = os.path.join(UPLOAD_FOLDER, unique_filename)

        os.makedirs(os.path.dirname(file_path), exist_ok=True)
        file.save(file_path)

        if not validate_password(data["password"]):
            return jsonify({"error": "Password must be 8+ chars, include upper, lower, number, and special char"}), 400

        if users_collection.find_one({"businessEmail": data["businessEmail"]}):
            return jsonify({"error": "Email already exists"}), 400

        hashed_password = bcrypt.hashpw(data["password"].encode("utf-8"), bcrypt.gensalt())

        user_data = {
            "businessName": data["businessName"],
            "businessCategory": data["businessCategory"],
            "businessOwner": data["businessOwner"],
            "businessSize": data["businessSize"],
            "businessSince": data["businessSince"],
            "yourName": data["yourName"],
            "yourRole": data["yourRole"],
            "contactNumber": data["contactNumber"],
            "businessEmail": data["businessEmail"],
            "businessLocation": data["businessLocation"],
            "password": hashed_password.decode("utf-8"),
            "status": "pending",
            "role": "user",
            "media": f"/uploads/{unique_filename}",
            "created_at": datetime.datetime.utcnow(),
        }

        try:
            users_collection.insert_one(user_data)
        except Exception as db_error:
            if os.path.exists(file_path):
                os.remove(file_path)
            return jsonify({"error": "Registration failed. Please try again."}), 500

        return jsonify({"message": "User registered successfully, waiting for admin approval"}), 201

    except Exception as e:
        return jsonify({"error": "An unexpected error occurred"}), 500

# -------------------------
# User Login
# -------------------------
def login_user():
    data = request.json
    user = users_collection.find_one({"businessEmail": data["businessEmail"]})
    if user and bcrypt.checkpw(data["password"].encode("utf-8"), user["password"].encode("utf-8")):
        token = jwt.encode({
            "id": str(user["_id"]),
            "role": user["role"],
            "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=3)
        }, SECRET_KEY)
        # Create a user object without the password field
        user_data = {
            "id": str(user["_id"]),
            "businessEmail": user.get("businessEmail", ""),
            "businessName": user.get("businessName", ""),
            "businessCategory": user.get("businessCategory", ""),
            "businessSize": user.get("businessSize", ""),
            "role": user.get("role", "")
        }
        return jsonify({"message": "Login successful", "token": token, "user": user_data}), 200
    return jsonify({"error": "Invalid credentials"}), 401

# -------------------------
# Edit User Profile
# -------------------------
def edit_user():
    auth_response = authenticate_user()
    if isinstance(auth_response, dict) and "error" in auth_response:
        return auth_response

    user_id = auth_response["id"]
    data = request.form.to_dict()
    update_data = {}

    allowed_fields = [
        "businessName", "businessCategory", "businessOwner", "businessSize",
        "businessSince", "yourName", "yourRole", "contactNumber", "businessEmail",
        "businessLocation", "password"
    ]
    for field in allowed_fields:
        if field in data and data[field]:
            if field == "password":
                hashed_password = bcrypt.hashpw(data["password"].encode("utf-8"), bcrypt.gensalt())
                update_data["password"] = hashed_password.decode("utf-8")
            else:
                update_data[field] = data[field]

    if "video" in request.files:
        file = request.files["video"]
        if file.filename != "" and allowed_file(file.filename):
            filename = secure_filename(file.filename)
            file_path = os.path.join(UPLOAD_FOLDER, filename)
            file.save(file_path)
            update_data["media"] = file_path

    users_collection.update_one({"_id": ObjectId(user_id)}, {"$set": update_data})
    return jsonify({"message": "Profile updated successfully"}), 200

# -------------------------
# Get and Update User Status (Admin only)
# -------------------------
def get_and_update_user_status():
    if request.method == 'PUT':
        data = request.json
        if "user_id" not in data or "status" not in data:
            return jsonify({"error": "Missing required fields: 'user_id' and 'status'"}), 400

        user_id = data["user_id"]
        status = data["status"]

        if status not in ["approved", "rejected"]:
            return jsonify({"error": "Invalid status. Status must be 'approved' or 'rejected'"}), 400

        users_collection.update_one({"_id": ObjectId(user_id)}, {"$set": {"status": status}})
        return jsonify({"message": f"User status updated to {status}"}), 200

    users = list(users_collection.find({}, {"password": 0}))
    for user in users:
        user["_id"] = str(user["_id"])
    return jsonify({"users": users}), 200

# -------------------------
# Get Profile
# -------------------------
def get_profile():
    auth_response = authenticate_user()
    if isinstance(auth_response, dict) and "error" in auth_response:
        return auth_response

    user_id = auth_response["id"]
    user = users_collection.find_one({"_id": ObjectId(user_id)}, {"password": 0})
    if not user:
        return jsonify({"error": "User not found"}), 404

    user["_id"] = str(user["_id"])
    return jsonify({"user": user}), 200
