import os
import uuid
import bcrypt  # type: ignore
import jwt  # type: ignore
import datetime  # type: ignore
from flask import request, jsonify  # type: ignore
from werkzeug.utils import secure_filename  # type: ignore
from bson import ObjectId  # type: ignore
from models.user_model import users_collection
from config.dbconfig import SECRET_KEY, UPLOAD_FOLDER, ALLOWED_EXTENSIONS, ALLOWED_DOCUMENT_EXTENSIONS, allowed_file, allowed_document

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
# Add to imports at the top
from config.dbconfig import SECRET_KEY, UPLOAD_FOLDER, ALLOWED_EXTENSIONS, ALLOWED_DOCUMENT_EXTENSIONS, allowed_file, allowed_document

# Update register_user function
def register_user():
    try:
        data = request.form
        files = request.files.getlist('media')  # Get all files with name 'media'
        documents = request.files.getlist('documents')  # Get all files with name 'documents'
        
        required_fields = [
            "businessName", "businessCategory", "businessOwner", "businessSize",
            "businessSince", "yourName", "yourRole", "contactNumber", "businessEmail",
            "businessLocation", "password"
        ]
        if not all(field in data for field in required_fields):
            return jsonify({"error": "Missing required fields"}), 400

        # Check if at least 3 images are uploaded
        if len(files) < 3:
            return jsonify({"error": "Please upload at least 3 images"}), 400

        # Validate and save all image files
        media_paths = []
        for file in files:
            if not file or file.filename == '':
                continue

            if not allowed_file(file.filename):
                return jsonify({"error": "Invalid file type. Allowed formats: " + ", ".join(ALLOWED_EXTENSIONS)}), 400

            filename = secure_filename(file.filename)
            unique_filename = f"{uuid.uuid4().hex}_{filename}"
            file_path = os.path.join(UPLOAD_FOLDER, unique_filename)

            os.makedirs(os.path.dirname(file_path), exist_ok=True)
            file.save(file_path)
            media_paths.append(f"/uploads/{unique_filename}")
            
        # Validate and save document files
        document_paths = []
        for document in documents:
            if not document or document.filename == '':
                continue

            if not allowed_document(document.filename):
                return jsonify({"error": "Invalid document type. Allowed formats: " + ", ".join(ALLOWED_DOCUMENT_EXTENSIONS)}), 400

            filename = secure_filename(document.filename)
            unique_filename = f"{uuid.uuid4().hex}_{filename}"
            file_path = os.path.join(UPLOAD_FOLDER, unique_filename)

            os.makedirs(os.path.dirname(file_path), exist_ok=True)
            document.save(file_path)
            document_paths.append(f"/uploads/{unique_filename}")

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
            "media": media_paths,  # Store array of image paths
            "documents": document_paths,  # Store array of document paths
            "businessLink": data.get("businessLink", ""),  # Add business link field
            "created_at": datetime.datetime.utcnow(),
        }

        try:
            users_collection.insert_one(user_data)
        except Exception as db_error:
            # Clean up uploaded files if database insertion fails
            for path in media_paths + document_paths:
                file_path = os.path.join(os.getcwd(), path.lstrip('/'))
                if os.path.exists(file_path):
                    os.remove(file_path)
            return jsonify({"error": "Registration failed. Please try again."}), 500

        return jsonify({"message": "User registered successfully, waiting for admin approval"}), 201

    except Exception as e:
        return jsonify({"error": "An unexpected error occurred"}), 500

# Update edit_user function to handle documents
def edit_user():
    auth_response = authenticate_user()
    if isinstance(auth_response, dict) and "error" in auth_response:
        return auth_response

    user_id = auth_response["id"]
    data = request.form.to_dict()
    update_data = {}
    
    # Get current user to check status
    current_user = users_collection.find_one({"_id": ObjectId(user_id)})
    if not current_user:
        return jsonify({"error": "User not found"}), 404

    allowed_fields = [
        "businessName", "businessCategory", "businessOwner", "businessSize",
        "businessSince", "yourName", "yourRole", "contactNumber", "businessEmail",
        "businessLocation", "password", "businessLink"
    ]
    for field in allowed_fields:
        if field in data and data[field]:
            if field == "password":
                hashed_password = bcrypt.hashpw(data["password"].encode("utf-8"), bcrypt.gensalt())
                update_data["password"] = hashed_password.decode("utf-8")
            else:
                update_data[field] = data[field]

    # Check if media files are being updated
    files = request.files.getlist('media')
    documents = request.files.getlist('documents')
    media_changed = False
    documents_changed = False
    
    if files and any(file.filename != "" for file in files):
        # Validate and save all image files
        media_paths = []
        for file in files:
            if file.filename != "" and allowed_file(file.filename):
                filename = secure_filename(file.filename)
                unique_filename = f"{uuid.uuid4().hex}_{filename}"
                file_path = os.path.join(UPLOAD_FOLDER, unique_filename)
                
                os.makedirs(os.path.dirname(file_path), exist_ok=True)
                file.save(file_path)
                media_paths.append(f"/uploads/{unique_filename}")
        
        media_changed = True
        
        # Check if we need to preserve existing media
        if "preserve_media" in data and data["preserve_media"]:
            # Get existing media paths from the string
            existing_paths = data["preserve_media"].split(",")
            # Combine with new uploads
            all_media = existing_paths + media_paths
            update_data["media"] = all_media
        else:
            # Only update with new files
            update_data["media"] = media_paths
    
    # Check if media has been changed by comparing with current user's media
    elif "preserve_media" in data:
        existing_paths = data["preserve_media"].split(",")
        if current_user.get("media") and set(existing_paths) != set(current_user.get("media")):
            media_changed = True
            update_data["media"] = existing_paths
    
    # Handle document files
    if documents and any(doc.filename != "" for doc in documents):
        # Validate and save all document files
        document_paths = []
        for document in documents:
            if document.filename != "" and allowed_document(document.filename):
                filename = secure_filename(document.filename)
                unique_filename = f"{uuid.uuid4().hex}_{filename}"
                file_path = os.path.join(UPLOAD_FOLDER, unique_filename)
                
                os.makedirs(os.path.dirname(file_path), exist_ok=True)
                document.save(file_path)
                document_paths.append(f"/uploads/{unique_filename}")
        
        documents_changed = True
        
        # Check if we need to preserve existing documents
        if "preserve_documents" in data and data["preserve_documents"]:
            # Get existing document paths from the string
            existing_docs = data["preserve_documents"].split(",")
            # Combine with new uploads
            all_documents = existing_docs + document_paths
            update_data["documents"] = all_documents
        else:
            # Only update with new files
            update_data["documents"] = document_paths
    
    # Check if documents have been changed by comparing with current user's documents
    elif "preserve_documents" in data:
        existing_docs = data["preserve_documents"].split(",")
        if current_user.get("documents") and set(existing_docs) != set(current_user.get("documents")):
            documents_changed = True
            update_data["documents"] = existing_docs
    
    # If user status was rejected and media or documents were changed, change to pending
    if (media_changed or documents_changed) and current_user.get("status") == "rejected":
        update_data["status"] = "pending"
        # Clear any previous rejection feedback
        update_data["feedback"] = ""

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

        update_data = {"status": status}
        
        # Store feedback if provided (for rejected status)
        if status == "rejected" and "feedback" in data:
            update_data["feedback"] = data["feedback"]

        users_collection.update_one({"_id": ObjectId(user_id)}, {"$set": update_data})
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
