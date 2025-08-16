# # routes/stripe_routes.py
# import stripe # type: ignore
# from flask import Blueprint, request, jsonify # type: ignore
# import datetime

# # Stripe API keys (Test mode)
# STRIPE_PUBLIC_KEY = 'pk_test_51QlpiQ06xEZj1ZhfAESxSg7cZxmw1fgWn6PYGrtIO7h7IaXa4jKcX4fn6lxcxRKbl9otIMbkArLqKx10cEKxqknj00bHV4uclJ'
# STRIPE_SECRET_KEY = 'sk_test_51QlpiQ06xEZj1ZhfqizspHQdQ4lYeTAnsGP5R9NP7YRdcNvOCO5aKQQN62OJwnob2jUMGYkVFcCy0FD8H6IGA2k400KeFzefN4'

# stripe.api_key = STRIPE_SECRET_KEY

# # Create the blueprint for Stripe-related routes
# stripe_routes = Blueprint('stripe_routes', __name__)

# # Route for creating the checkout session with Stripe
# @stripe_routes.route('/create-checkout-session', methods=['POST'])
# def create_checkout_session():
#     try:
#         data = request.get_json()
#         plan_price = data.get('plan_price')

#         if not plan_price:
#             return jsonify({"error": "Missing plan price"}), 400

#         try:
#             unit_amount = int(float(plan_price))  # Ensure proper conversion
#         except ValueError:
#             return jsonify({"error": "Invalid price format"}), 400

#         session = stripe.checkout.Session.create(
#             payment_method_types=['card'],
#             line_items=[{
#                 'price_data': {
#                     'currency': 'usd',
#                     'unit_amount': unit_amount,
#                     'product_data': {'name': 'Marketing Plan'}
#                 },
#                 'quantity': 1,
#             }],
#             mode='payment',
#             success_url='http://localhost:5173/success',
#             cancel_url='http://localhost:5173/cancel',
#         )

#         return jsonify({'id': session.id})
#     except Exception as e:
#         return jsonify({'error': 'Failed to create checkout session, please try again later.'}), 500

# # Route for successful payment
# @stripe_routes.route('/success')
# def success():
#     return "Payment successful!"

# # Route for canceled payment
# @stripe_routes.route('/cancel')
# def cancel():
#     return "Payment cancelled!"
