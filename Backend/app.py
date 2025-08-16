from flask import Flask, jsonify, request, send_from_directory,session
from flask_cors import CORS
from flask_mail import Mail
from pymongo import MongoClient
import os
from config.dbconfig import MONGO_URI, UPLOAD_FOLDER
import subprocess
import requests

# Import Blueprints
from routes.user_routes import user_routes
from routes.product_routes import product_bp
from routes.plan_routes import plan_routes
from routes.stripe_routes import stripe_routes
from routes.fb_integration import fb_routes
from routes.post_routes import post_routes
from controller.schedule_controller import create_post_routes
from scheduler.scheduler import run_scheduler

# Initialize Flask app
app = Flask(__name__)

# Enable CORS
CORS(app, origins="http://localhost:5174", supports_credentials=True)

# MongoDB setup
client = MongoClient(MONGO_URI)
db = client["testdb"]

# Mail Configuration
app.config['MAIL_SERVER'] = 'smtp.gmail.com'
app.config['MAIL_PORT'] = 587
app.config['MAIL_USE_TLS'] = True
app.config['MAIL_USERNAME'] = 'shanwaqarfarooq982@gmail.com'
app.config['MAIL_PASSWORD'] = 'lcwb kjti ulnu egry'
mail = Mail(app)

# Register Blueprints
app.secret_key = os.urandom(24)

# Register the blueprint
app.register_blueprint(fb_routes)
app.register_blueprint(user_routes, url_prefix="/api")
app.register_blueprint(product_bp, url_prefix='/product')
app.register_blueprint(plan_routes, url_prefix='/plans')
app.register_blueprint(stripe_routes)
app.register_blueprint(post_routes,url_prefix='/posted')
create_post_routes(app)


@app.route('/')
def home():
    return "Social Media Scheduler Running"


@app.route('/predict', methods=['POST'])
def predict():
    data = request.get_json()
    
    if 'prompt' not in data:
        return jsonify({"error": "Prompt is required"}), 400
    
    prompt = data['prompt']  

    try:
        result = subprocess.run(
            ["ollama", "run", "deepseek-r1:7b", prompt],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            check=True
        )
        
        full_output = result.stdout.decode('utf-8')
        
        # Extract only the part after </think>
        if '</think>' in full_output:
            # Split on </think> and take the part after, then clean up whitespace
            final_response = full_output.split('</think>', 1)[1].strip()
        else:
            # If no </think> tag found, return full output
            final_response = full_output.strip()

        return jsonify({"response": final_response})
    
    except subprocess.CalledProcessError as e:
        return jsonify({"error": f"Error running model: {e.stderr.decode('utf-8')}"}), 500
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    

@app.route('/uploads/<filename>')
def uploaded_file(filename):
    return send_from_directory(UPLOAD_FOLDER, filename)



# Location

@app.route('/get-address', methods=['POST'])
def get_address():
    data = request.get_json()
    lat = data.get('lat')
    lon = data.get('lon')

    if not lat or not lon:
        return jsonify({'error': 'Missing coordinates'}), 400

    url = f'https://nominatim.openstreetmap.org/reverse?format=json&lat={lat}&lon={lon}&zoom=18&addressdetails=1'
    headers = {'User-Agent': 'ReactApp/1.0'}
    response = requests.get(url, headers=headers)

    if response.status_code == 200:
        address = response.json().get('display_name')
        return jsonify({'address': address})
    else:
        return jsonify({'error': 'Failed to fetch address'}), 500

# Run App
if __name__ == "__main__":
    run_scheduler()
    app.run(debug=True)
