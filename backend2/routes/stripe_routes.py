from flask import Blueprint, request, jsonify
from flask_cors import cross_origin
from datetime import datetime, timedelta
from pymongo import MongoClient
from bson.objectid import ObjectId  # Add this import
import stripe
from models.user_model import users_collection

stripe_routes = Blueprint('stripe_routes', __name__)

# Stripe Configuration
stripe.api_key = 'sk_test_51QlpiQ06xEZj1ZhfqizspHQdQ4lYeTAnsGP5R9NP7YRdcNvOCO5aKQQN62OJwnob2jUMGYkVFcCy0FD8H6IGA2k400KeFzefN4'

# MongoDB Setup
client = MongoClient('mongodb://localhost:27017/elevate')
db = client['elevate']
payments = db['payments']
plans_collection = db['plans']


# Utility: Get active plan
def get_active_plan(email):
    return payments.find_one({
        "email": email,
        "expiry_date": {"$gt": datetime.utcnow()},
        "payment_status": "paid"
    })


# Create Checkout Session
@stripe_routes.route('/create-checkout-session', methods=['POST'])
@cross_origin()
def create_checkout_session():
    try:
        data = request.get_json()
        required_fields = ['plan_price', 'plan_email', 'plan_name', 'plan_duration', 'num_posts']

        if not all(data.get(field) for field in required_fields):
            return jsonify({"error": "Missing required fields"}), 400

        unit_amount = int(float(data['plan_price']) * 100)
        unit_amount=int(unit_amount/280);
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
                'num_posts': data['num_posts'],
                'plan_name': data['plan_name'],
                'custom': str(data.get('custom', False)).lower()
            }
        )

        return jsonify({'id': session.id})

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# Handle Stripe Success
@stripe_routes.route('/handle-success', methods=['GET'])
@cross_origin()
def handle_success():
    try:
        session_id = request.args.get('session_id')
        session = stripe.checkout.Session.retrieve(session_id)

        if session.payment_status != 'paid':
            return jsonify({"error": "Payment not completed"}), 400

        # Read metadata
        metadata = session.metadata
        email = metadata.get('email')
        
        num_posts = int(metadata.get('num_posts', 0))
        duration = metadata.get('duration', '1 month').lower()
        is_custom = metadata.get('custom', 'false') == 'true'
        is_update = metadata.get('is_update', 'false') == 'true'

        # Calculate expiry date
        expiry_date = datetime.utcnow()
        if 'day' in duration:
            expiry_date += timedelta(days=int(duration.split()[0]))
        elif 'month' in duration:
            expiry_date += timedelta(weeks=4 * int(duration.split()[0]))
        elif 'week' in duration:
            expiry_date += timedelta(weeks=int(duration.split()[0]))
        elif 'year' in duration:
            expiry_date += timedelta(weeks=52 * int(duration.split()[0]))
        else:
            expiry_date += timedelta(weeks=4)

        # If this is an update to an existing plan
        if is_update:
            current_plan_id = metadata.get('current_plan_id')
            current_posts_used = int(metadata.get('current_posts_used', 0))
            
            # Get the current plan to check its expiry date
            current_plan = payments.find_one({"_id": ObjectId(current_plan_id)})
            
            if current_plan:
                # Use the later expiry date
                final_expiry_date = max(current_plan['expiry_date'], expiry_date)
                
                # Calculate the new total posts (existing posts + new posts)
                total_posts = current_plan['num_posts'] + num_posts
                
                # Update the existing plan
                result = payments.update_one(
                    {"_id": ObjectId(current_plan_id)},
                    {"$set": {
                        "num_posts": total_posts,  # Add new posts to existing posts
                        "expiry_date": final_expiry_date,  # Use the later expiry date
                        "amount": current_plan['amount'] + session.amount_total / 100,  # Add new amount to existing amount
                        "updated_at": datetime.utcnow(),  # Add update timestamp
                    }}
                )
                
                if result.modified_count == 1:
                    return jsonify({"success": True, "message": "Plan updated successfully"})
                else:
                    # If update failed, create a new plan record as fallback
                    pass
        
        # Insert new payment record (for new subscriptions or as fallback for failed updates)
        payment_data = {
            "email": email,
            "amount": session.amount_total / 100,
            "payment_status": "paid",
            "purchase_date": datetime.utcnow(),
            "expiry_date": expiry_date,
            "num_posts": num_posts,
            "posts_used": 0,
            "custom": is_custom
        }

        payments.insert_one(payment_data)
        return jsonify({"success": True})

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# Consume One Post (Decrement Usage)
@stripe_routes.route('/consume-post', methods=['POST'])
@cross_origin()
def consume_post():
    try:
        data = request.get_json()
        email = data.get('email')

        if not email:
            return jsonify({"error": "Email is required"}), 400

        # Find a valid plan
        active_plan = payments.find_one({
            "email": email,
            "expiry_date": {"$gt": datetime.utcnow()},
            "payment_status": "paid",
            "$expr": {"$lt": ["$posts_used", "$num_posts"]}
        })

        if not active_plan:
            return jsonify({"error": "No available plan or limit reached"}), 404

        # Increment posts_used
        result = payments.update_one(
            {"_id": active_plan['_id']},
            {"$inc": {"posts_used": 1}}
        )

        if result.modified_count == 1:
            return jsonify({"success": True, "message": "Post usage updated"})
        else:
            return jsonify({"error": "Failed to update post usage"}), 500

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# Refund One Post (Decrement Usage)
@stripe_routes.route('/refund-post', methods=['POST'])
@cross_origin()
def refund_post():
    try:
        data = request.get_json()
        email = data.get('email')

        if not email:
            return jsonify({"error": "Email is required"}), 400

        # Find a valid plan
        active_plan = payments.find_one({
            "email": email,
            "expiry_date": {"$gt": datetime.utcnow()},
            "payment_status": "paid",
            "posts_used": {"$gt": 0}  # Ensure there are posts used to refund
        })

        if not active_plan:
            return jsonify({"error": "No active plan with used posts found"}), 404

        # Decrement posts_used
        result = payments.update_one(
            {"_id": active_plan['_id']},
            {"$inc": {"posts_used": -1}}
        )

        if result.modified_count == 1:
            return jsonify({"success": True, "message": "Post refunded successfully"})
        else:
            return jsonify({"error": "Failed to refund post"}), 500

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# Check Subscription Status
@stripe_routes.route('/check-subscription', methods=['GET'])
@cross_origin()
def check_subscription():
    try:
        email = request.args.get('email')
        if not email:
            return jsonify({"error": "Email required"}), 400

        plan = get_active_plan(email)
        if not plan:
            return jsonify({"subscribed": False})

        user = users_collection.find_one({"businessEmail": email}, {"password": 0})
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
        return jsonify({"error": str(e)}), 500


# Generate Payment Reports
@stripe_routes.route('/payment-reports', methods=['GET'])
@cross_origin()
def payment_reports():
    try:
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
        reports = []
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
        return jsonify({"error": str(e)}), 500


# Update Existing Subscription
@stripe_routes.route('/update-subscription', methods=['POST'])
@cross_origin()
def update_subscription():
    try:
        data = request.get_json()
        required_fields = ['plan_price', 'plan_email', 'plan_name', 'plan_duration', 'num_posts']

        if not all(data.get(field) for field in required_fields):
            return jsonify({"error": "Missing required fields"}), 400

        email = data['plan_email']
        
        # Check if user has an active plan
        active_plan = get_active_plan(email)
        if not active_plan:
            return jsonify({"error": "No active subscription found"}), 404
            
        # Calculate new expiry date based on the selected plan
        new_duration = data['plan_duration'].lower()
        new_expiry_date = datetime.utcnow()
        
        if 'day' in new_duration:
            new_expiry_date += timedelta(days=int(new_duration.split()[0]))
        elif 'month' in new_duration:
            new_expiry_date += timedelta(weeks=4 * int(new_duration.split()[0]))
        elif 'week' in new_duration:
            new_expiry_date += timedelta(weeks=int(new_duration.split()[0]))
        elif 'year' in new_duration:
            new_expiry_date += timedelta(weeks=52 * int(new_duration.split()[0]))
        else:
            new_expiry_date += timedelta(weeks=4)
            
        # Use the later expiry date (keep existing if it's later than new calculation)
        final_expiry_date = max(active_plan['expiry_date'], new_expiry_date)
        
        # Calculate price for checkout
        unit_amount = int(float(data['plan_price']) * 100)
        unit_amount = int(unit_amount/280)
        
        # Create checkout session
        session = stripe.checkout.Session.create(
            payment_method_types=['card'],
            line_items=[{
                'price_data': {
                    'currency': 'usd',
                    'unit_amount': unit_amount,
                    'product_data': {'name': f"Update to {data['plan_name']}"}
                },
                'quantity': 1,
            }],
            mode='payment',
            success_url='http://localhost:5173/plan/success?session_id={CHECKOUT_SESSION_ID}&update=true',
            cancel_url='http://localhost:5173/plan',
            metadata={
                'email': email,
                'duration': data['plan_duration'],
                'num_posts': data['num_posts'],
                'plan_name': data['plan_name'],
                'is_update': 'true',
                'current_plan_id': str(active_plan['_id']),
                'current_posts_used': str(active_plan.get('posts_used', 0))
            }
        )

        return jsonify({'id': session.id})

    except Exception as e:
        return jsonify({'error': str(e)}), 500
