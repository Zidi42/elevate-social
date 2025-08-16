from flask import jsonify, request, session
import requests
import os
from datetime import datetime
from functools import wraps
from models.social import SocialMediaManager

# Load configuration from environment
FB_APP_ID = os.getenv('FB_APP_ID', '514790294904367')
FB_APP_SECRET = os.getenv('FB_APP_SECRET', '7e02ef1ebe5a4efebf4e76878abd3b92')
FB_REDIRECT_URI = os.getenv('FB_REDIRECT_URI', 'http://localhost:5000/callback')
FB_API_VERSION = os.getenv('FB_API_VERSION', 'v18.0')

social_manager = SocialMediaManager()

def auth_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        email = session.get('email')
        if not email:
            return jsonify({'error': 'Unauthorized'}), 401
        return f(*args, **kwargs)
    return decorated_function

def init_routes(app):
    @app.route('/api/init-auth', methods=['GET'])
    def init_auth():
        email = request.args.get('email')
        if not email or '@' not in email:
            return jsonify({'error': 'Valid email is required'}), 400
        
        session['email'] = email
        social_manager.get_or_create_user(email)
        
        fb_login_url = (
            f"https://www.facebook.com/{FB_API_VERSION}/dialog/oauth?"
            f"client_id={FB_APP_ID}&redirect_uri={FB_REDIRECT_URI}&"
            "scope=pages_manage_posts,pages_read_engagement,"
            "pages_show_list,instagram_basic,instagram_content_publish"
        )
        return jsonify({'auth_url': fb_login_url})

    @app.route('/api/auth-callback', methods=['GET'])
    def auth_callback():
        email = session.get('email')
        if not email:
            return jsonify({'error': 'Session expired or invalid'}), 401
        
        code = request.args.get('code')
        if not code:
            return jsonify({'error': 'Authorization code missing'}), 400
        
        try:
            token_url = f"https://graph.facebook.com/{FB_API_VERSION}/oauth/access_token"
            response = requests.get(
                token_url,
                params={
                    'client_id': FB_APP_ID,
                    'redirect_uri': FB_REDIRECT_URI,
                    'client_secret': FB_APP_SECRET,
                    'code': code
                },
                timeout=10
            )
            response.raise_for_status()
            data = response.json()
            
            if 'access_token' not in data:
                return jsonify({'error': 'Failed to get access token', 'details': data}), 400
            
            social_manager.update_token(email, data['access_token'])
            return jsonify({'success': True, 'message': 'Authentication successful'})
        
        except requests.exceptions.RequestException as e:
            return jsonify({'error': f"Facebook API error: {str(e)}"}), 500

    @app.route('/api/user-pages', methods=['GET'])
    @auth_required
    def get_user_pages():
        email = session.get('email')
        user = social_manager.get_user_data(email)
        
        if not user or not user.get('access_token'):
            return jsonify({'error': 'User not authenticated'}), 401
        
        try:
            pages = social_manager.get_facebook_pages(user['access_token'])
            instagrams = social_manager.get_instagram_accounts(pages)
            
            social_manager.save_user_pages(email, pages)
            social_manager.save_instagram_accounts(email, instagrams)
            
            return jsonify({
                'success': True,
                'pages': pages,
                'instagram_accounts': instagrams
            })
        
        except requests.exceptions.RequestException as e:
            return jsonify({'error': f"Facebook API error: {str(e)}"}), 500
        except Exception as e:
            return jsonify({'error': f"Server error: {str(e)}"}), 500

    @app.route('/api/create-post', methods=['POST'])
    @auth_required
    def create_post():
        email = session.get('email')
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        required_fields = ['destination_id', 'message']
        if not all(field in data for field in required_fields):
            return jsonify({'error': 'Missing required fields'}), 400

        try:
            result = social_manager.create_social_post(
                email,
                data['destination_id'],
                data['message'],
                data.get('image_url')
            )
            return jsonify(result)
        
        except ValueError as e:
            return jsonify({'error': str(e)}), 400
        except requests.exceptions.RequestException as e:
            return jsonify({'error': f"Facebook API error: {str(e)}"}), 500
        except Exception as e:
            return jsonify({'error': f"Server error: {str(e)}"}), 500

    @app.route('/api/schedule-post', methods=['POST'])
    @auth_required
    def schedule_post():
        email = session.get('email')
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No data provided'}), 400
        
        required_fields = ['destination_id', 'message', 'schedule_time']
        if not all(field in data for field in required_fields):
            return jsonify({'error': 'Missing required fields'}), 400

        try:
            scheduled_post = {
                'email': email,
                'destination_id': data['destination_id'],
                'message': data['message'],
                'image_url': data.get('image_url'),
                'scheduled_time': datetime.fromisoformat(data['schedule_time']),
                'status': 'pending',
                'created_at': datetime.utcnow()
            }
            
            social_manager.schedule_post(scheduled_post)
            return jsonify({
                'success': True,
                'message': 'Post scheduled successfully',
                'scheduled_time': data['schedule_time']
            })
        
        except ValueError as e:
            return jsonify({'error': f"Invalid date format: {str(e)}"}), 400
        except Exception as e:
            return jsonify({'error': f"Server error: {str(e)}"}), 500