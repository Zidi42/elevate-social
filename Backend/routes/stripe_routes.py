from flask import Blueprint, request, jsonify
import stripe
from flask_cors import cross_origin
from datetime import datetime, timedelta
from bson.objectid import ObjectId
from pymongo import MongoClient
from models.user_model import users_collection
stripe_routes = Blueprint('stripe_routes', __name__)

# Stripe Configuration
stripe.api_key = 'sk_test_51QlpiQ06xEZj1ZhfqizspHQdQ4lYeTAnsGP5R9NP7YRdcNvOCO5aKQQN62OJwnob2jUMGYkVFcCy0FD8H6IGA2k400KeFzefN4'

# MongoDB Configuration
client = MongoClient('mongodb://localhost:27017/')
db = client['testdb']
payments = db['payments']

def get_active_plan(email):
    try:
        return payments.find_one({
            "email": email,
            "expiry_date": {"$gt": datetime.utcnow()},
            "payment_status": "paid"
        })
    except Exception as e:
        print("Error fetching active plan:", e)
        return None

@stripe_routes.route('/create-checkout-session', methods=['POST'])
@cross_origin()
def create_checkout_session():
    try:
        data = request.get_json()
        required_fields = ['plan_price', 'plan_email', 'plan_name', 'plan_duration', 'num_posts']
        
        if not all(data.get(field) for field in required_fields):
            return jsonify({"error": "Missing required fields"}), 400

        unit_amount = int(float(data['plan_price']) * 100)
        
        # Create Stripe Checkout session
        session = stripe.checkout.Session.create(
            payment_method_types=['card'],
            line_items=[{
                'price_data': {
                    'currency': 'usd',
                    'unit_amount': unit_amount,
                    'product_data': {'name': data['plan_name']}
                },
                'quantity': 1,
            }],
            mode='payment',
            success_url='http://localhost:5173/plan/success?session_id={CHECKOUT_SESSION_ID}',
            cancel_url='http://localhost:5173/plan',
            metadata={
                'email': data['plan_email'],
                'duration': data['plan_duration'],
                'num_posts': data['num_posts']
            }
        )

        print(f"Stripe session created successfully. Session ID: {session.id}")
        return jsonify({'id': session.id})

    except Exception as e:
        print("Checkout error:", str(e))
        return jsonify({'error': str(e)}), 500

@stripe_routes.route('/check-subscription', methods=['GET'])
@cross_origin()
def check_subscription():
    try:
        email = request.args.get('email')
        if not email:
            return jsonify({"error": "Email required"}), 400
            
        plan = get_active_plan(email)
        if not plan:
            print(f"No active plan found for {email}")
            return jsonify({"subscribed": False})

        # Fetch user profile information
        user = users_collection.find_one({"businessEmail": email}, {"password": 0})
        if not user:
            return jsonify({"error": "User not found"}), 404

        print(f"Active plan found for {email}, Expiry Date: {plan['expiry_date']}")
        return jsonify({
            "subscribed": True,
            "expiry_date": plan['expiry_date'].isoformat(),
            "num_posts": plan['num_posts'],
            "posts_used": plan.get('posts_used', 0),
            "user": {
                "businessName": user.get("businessName"),
                "yourName": user.get("yourName"),
                "yourRole": user.get("yourRole"),
                "contactNumber": user.get("contactNumber"),
                "businessLocation": user.get("businessLocation"),
                "media": user.get("media")
            }
        })
        
    except Exception as e:
        print("Subscription check error:", e)
        return jsonify({"error": str(e)}), 500

@stripe_routes.route('/handle-success', methods=['GET'])
@cross_origin()
def handle_success():
    try:
        session_id = request.args.get('session_id')
        print(f"Received success callback for session_id: {session_id}")
        
        session = stripe.checkout.Session.retrieve(session_id)
        if session.payment_status != 'paid':
            print(f"Payment not completed for session_id: {session_id}")
            return jsonify({"error": "Payment not completed"}), 400

        # Calculate expiry date based on duration
        duration = session.metadata.get('duration', '1 month')
        expiry_date = datetime.utcnow()
        if duration == '1 week':
            expiry_date += timedelta(weeks=1)
        elif duration == '1 month':
            expiry_date += timedelta(weeks=4)
        else:
            expiry_date += timedelta(weeks=52)

        print(f"Calculated expiry_date: {expiry_date} for email {session.metadata['email']}")

        # Store payment in database
        print(f"Inserting payment for {session.metadata['email']} with amount {session.amount_total / 100}")
        payment_data = {
            "email": session.metadata['email'],
            "amount": session.amount_total / 100,
            "payment_status": "paid",
            "purchase_date": datetime.utcnow(),
            "expiry_date": expiry_date,
            "num_posts": int(session.metadata['num_posts']),
            "posts_used": 0
        }
        
        result = payments.insert_one(payment_data)
        print(f"Payment inserted successfully with MongoDB ObjectId: {result.inserted_id}")

        return jsonify({"success": True})
        
    except Exception as e:
        print("Payment success error:", e)
        return jsonify({"error": str(e)}), 500


@stripe_routes.route('/payment-reports', methods=['GET'])
@cross_origin()
def payment_reports():
    try:
        reports = []
        pipeline = [
            {
                "$group": {
                    "_id": {
                        "email": "$email",
                        "num_posts": "$num_posts",
                        "expiry_date": "$expiry_date"
                    },
                    "total_payment": {"$sum": "$amount"},
                    "times_activated": {"$sum": 1},
                    "posts_used": {"$sum": "$posts_used"}
                }
            },
            {
                "$sort": {"_id.expiry_date": -1}
            }
        ]

        results = list(payments.aggregate(pipeline))
        for record in results:
            email = record['_id']['email']
            user = users_collection.find_one({"businessEmail": email}, {"password": 0})

            reports.append({
                "email": email,
                "businessName": user.get("businessName") if user else "N/A",
                "yourName": user.get("yourName") if user else "N/A",
                "planPosts": record['_id']['num_posts'],
                "totalPayment": record['total_payment'],
                "timesActivated": record['times_activated'],
                "postsUsed": record['posts_used'],
                "lastExpiryDate": record['_id']['expiry_date']
            })

        return jsonify({"reports": reports})

    except Exception as e:
        print("Error generating payment reports:", str(e))
        return jsonify({"error": str(e)}), 500
