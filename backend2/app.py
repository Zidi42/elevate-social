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
from routes.admin_routes import admin_routes
from controller.schedule_controller import create_post_routes
from scheduler.scheduler import run_scheduler, set_mail_instance

# Initialize Flask app
app = Flask(__name__)

# Enable CORS
# Replace the two CORS lines with this single configuration
CORS(app, resources={r"/*": {"origins": "http://localhost:5173"}}, supports_credentials=True)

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
app.register_blueprint(admin_routes, url_prefix='/admin')
create_post_routes(app)


@app.route('/')
def home():
    return "Social Media Scheduler Running"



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

    if response.status_code != 200:
        return jsonify({'error': 'Failed to fetch address'}), 500

    address = response.json().get('display_name')

    # Beautiful Leaflet + Watercolor tile map
    map_html = f"""
    <link rel="stylesheet" href="https://unpkg.com/leaflet/dist/leaflet.css" />
    <script src="https://unpkg.com/leaflet/dist/leaflet.js"></script>
    <div id="map" style="width: 100%; height: 400px;"></div>
    <script>
        var map = L.map('map').setView([{lat}, {lon}], 16);
        L.tileLayer('https://tiles.stadiamaps.com/tiles/stamen_watercolor/{{z}}/{{x}}/{{y}}.jpg', {{
            attribution: 'Map tiles © Stamen Design, Data © OpenStreetMap contributors',
            maxZoom: 18
        }}).addTo(map);
        L.marker([{lat}, {lon}]).addTo(map);
    </script>
    """

    return jsonify({
        'address': address,
        'map_html': map_html
    })

# Run App
if __name__ == "__main__":
    # Pass mail instance to scheduler
    set_mail_instance(mail)
    run_scheduler()
    app.run(debug=True)
