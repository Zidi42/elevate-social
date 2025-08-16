from flask import Blueprint, request, jsonify
import random
import datetime
import bcrypt
from pymongo import MongoClient
from config.dbconfig import MONGO_URI
from flask_mail import Mail, Message
from controller.user_controller import (
    register_user,
    login_user,
    edit_user,
    get_and_update_user_status,
    get_profile
)

# Initialize Blueprint
user_routes = Blueprint("user_routes", __name__)

from config.dbconfig import db

users_collection = db["user"]

# Email Configuration
mail = Mail()

# 🟢 User Authentication Routes
user_routes.route("/profile", methods=["GET"])(get_profile)
user_routes.route("/signup", methods=["POST"])(register_user)
user_routes.route("/login", methods=["POST"])(login_user)
user_routes.route("/edit", methods=["PUT"])(edit_user)
user_routes.route("/update-status", methods=["GET", "PUT"])(get_and_update_user_status)



@user_routes.route('/send-reset-otp', methods=['POST'])
def send_reset_otp():
    data = request.get_json()
    email = data.get('email')
    otp = data.get('otp')  # Get OTP from frontend

    if not email or not otp:
        return jsonify({"error": "Email and OTP are required"}), 400

    # Send OTP via email
    msg = Message("Password Reset OTP", sender="your-email@example.com", recipients=[email])
    msg.body = f"Your OTP for password reset is: {otp}. It is valid for 5 minutes."
    mail.send(msg)

    return jsonify({"message": "Password reset OTP sent successfully"}), 200


# Route to verify OTP and update the password
@user_routes.route('/reset-password', methods=['POST'])
def reset_password():
    data = request.get_json()
    email = data.get('email')
    new_password = data.get('newPassword')

    if not email or not new_password:
        return jsonify({"error": "Email and new password are required"}), 400

    user = users_collection.find_one({"businessEmail": email})

    if not user:
        return jsonify({"error": "User not found"}), 404

    # Hash the new password before updating it
    hashed_password = bcrypt.hashpw(new_password.encode('utf-8'), bcrypt.gensalt())

    # Update the password - use businessEmail to match the find query
    users_collection.update_one(
        {"businessEmail": email},
        {"$set": {"password": hashed_password.decode('utf-8')}}  # Also decode the hashed password
    )

    return jsonify({"message": "Password successfully updated"}), 200

@user_routes.route('/verify-email', methods=['POST'])
def verify_email():
    data = request.get_json()
    email = data.get('email')
    otp = data.get('otp')
    print(email)
    print(otp)

    user = users_collection.find_one({"businessEmail": email})
    if not user:
        return jsonify({"error": "User not found"}), 404

    # Check if OTP matches
    if user.get('verification_otp') != otp:
        return jsonify({"error": "Invalid OTP"}), 400

    # If OTP is valid, mark the user as verified
    users_collection.update_one(
        {"email": email},
        {"$set": {"is_verified": True}, "$unset": {"verification_otp": "", "otp_expiry": ""}}
    )

    return jsonify({"message": "Email successfully verified"}), 200