# routes/auth_routes.py
from flask import Blueprint, request, jsonify # type: ignore
from flask_mail import Message # type: ignore
import random
import datetime
from flask_cors import cross_origin # type: ignore
from config.dbconfig import db, mail  # Ensure this is imported from the correct location

# MongoDB collection for users
users_collection = db["user"]

# Create the blueprint for authentication-related routes
auth_routes = Blueprint('auth_routes', __name__)

# Route to request OTP for password reset
@auth_routes.route('/request-password-reset', methods=['POST'])
@cross_origin(origin='http://localhost:5173', supports_credentials=True)  # Allow cross-origin for this route
def request_password_reset():
    data = request.get_json()
    email = data.get('email')
    user = users_collection.find_one({"email": email})
    
    if not user:
        return jsonify({"error": "User not found"}), 404
    
    otp = random.randint(100000, 999999)
    users_collection.update_one({"email": email}, {"$set": {"reset_otp": otp, "otp_expiry": datetime.datetime.utcnow() + datetime.timedelta(minutes=10)}})
    
    msg = Message("Password Reset OTP", sender="your_email@gmail.com", recipients=[email])
    msg.body = f"Your OTP for password reset is: {otp}. It is valid for 10 minutes."
    mail.send(msg)
    
    return jsonify({"message": "OTP sent successfully"})

# Route to reset password using OTP
@auth_routes.route('/reset-password', methods=['POST'])
@cross_origin(origin='http://localhost:5173', supports_credentials=True)  # Allow cross-origin for this route
def reset_password():
    data = request.get_json()
    email = data.get('email')
    otp = data.get('otp')
    new_password = data.get('password')
    
    user = users_collection.find_one({"email": email})
    
    if not user:
        return jsonify({"error": "User not found"}), 404
    
    if 'reset_otp' not in user or 'otp_expiry' not in user:
        return jsonify({"error": "Invalid or expired OTP"}), 400
    
    if datetime.datetime.utcnow() > user['otp_expiry']:
        return jsonify({"error": "OTP expired"}), 400
    
    if user['reset_otp'] != otp:
        return jsonify({"error": "Invalid OTP"}), 400
    
    # Hash the new password
    hashed_password = bcrypt.hashpw(new_password.encode('utf-8'), bcrypt.gensalt())
    users_collection.update_one({"email": email}, {"$set": {"password": hashed_password}, "$unset": {"reset_otp": "", "otp_expiry": ""}})

    return jsonify({"message": "Password successfully reset"})
