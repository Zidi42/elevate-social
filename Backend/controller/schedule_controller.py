from flask import request, jsonify, session
from datetime import datetime, timedelta, timezone
from bson import ObjectId
from flask_cors import cross_origin
from config.dbconfig import db
import json

scheduled_posts = db['scheduled']

def create_post_routes(app):

    @app.route('/api/schedule-post', methods=['POST', 'OPTIONS'])
    @cross_origin(origins='http://localhost:5173', supports_credentials=True)  # Adjust origin as needed
    def schedule_post():
        data = request.get_json()
        if not data:
            return jsonify({'error': 'Missing JSON body'}), 400

        # Safer to get email from session instead of request body
        email = data.get('email')
        if not email:
            return jsonify({'error': 'Unauthorized'}), 401

        required_fields = ['destination_id', 'message', 'schedule_time', 'access_token']
        if not all(field in data for field in required_fields):
            return jsonify({'error': 'Missing required fields'}), 400

        # Parse schedule_time, force UTC if no tzinfo
        try:
            schedule_time = datetime.fromisoformat(data['schedule_time'])
            if schedule_time.tzinfo is None:
                schedule_time = schedule_time.replace(tzinfo=timezone.utc)
        except Exception:
            return jsonify({'error': 'Invalid schedule_time format'}), 400

        now = datetime.utcnow().replace(tzinfo=timezone.utc)

        if schedule_time < now:
            return jsonify({'error': 'Cannot schedule posts in the past'}), 400

        if schedule_time > now + timedelta(days=30):
            return jsonify({'error': 'Cannot schedule posts more than 30 days ahead'}), 400

        # Parse access_token, which may be a JSON string with 'value' key
        access_token_raw = data['access_token']
        try:
            token_json = json.loads(access_token_raw)
            access_token = token_json.get('value', access_token_raw)
        except (json.JSONDecodeError, TypeError):
            access_token = access_token_raw

        post_doc = {
            "email": email,
            "destination_id": data["destination_id"],
            "access_token": access_token,
            "message": data["message"],
            "image_url": data.get("image_url"),
            "scheduled_time": schedule_time,
            "status": "pending",
            "created_at": now
        }

        scheduled_posts.insert_one(post_doc)

        return jsonify({'success': True, 'message': 'Post scheduled successfully'})

    @app.route('/api/get-scheduled-posts', methods=['GET', 'OPTIONS'])
    @cross_origin(origins='http://localhost:5173', supports_credentials=True)
    def get_scheduled_posts():
        email = session.get('email')
        if not email:
            return jsonify({'error': 'Unauthorized'}), 401

        posts = list(scheduled_posts.find({"email": email}))
        for post in posts:
            post['_id'] = str(post['_id'])  # Convert ObjectId to string

        return jsonify({'scheduled_posts': posts})

    @app.route('/api/update-scheduled-post/<id>', methods=['PUT', 'OPTIONS'])
    @cross_origin(origins='http://localhost:5173', supports_credentials=True)
    def update_scheduled_post(id):
        email = session.get('email')
        if not email:
            return jsonify({'error': 'Unauthorized'}), 401

        data = request.get_json()
        if not data:
            return jsonify({'error': 'Missing JSON body'}), 400

        update_fields = {}

        if 'message' in data:
            update_fields['message'] = data['message']
        if 'image_url' in data:
            update_fields['image_url'] = data['image_url']
        if 'schedule_time' in data:
            try:
                new_time = datetime.fromisoformat(data['schedule_time'])
                if new_time.tzinfo is None:
                    new_time = new_time.replace(tzinfo=timezone.utc)
                now = datetime.utcnow().replace(tzinfo=timezone.utc)
                if new_time < now:
                    return jsonify({'error': 'Cannot schedule in the past'}), 400
                if new_time > now + timedelta(days=30):
                    return jsonify({'error': 'Schedule too far in future'}), 400
                update_fields['scheduled_time'] = new_time
            except Exception:
                return jsonify({'error': 'Invalid date format'}), 400

        if not update_fields:
            return jsonify({'error': 'No valid fields to update'}), 400

        result = scheduled_posts.update_one(
            {"_id": ObjectId(id), "email": email},
            {"$set": update_fields}
        )

        if result.matched_count:
            return jsonify({'success': True, 'message': 'Scheduled post updated'})
        else:
            return jsonify({'error': 'Post not found or unauthorized'}), 404

    @app.route('/api/delete-scheduled-post/<id>', methods=['DELETE', 'OPTIONS'])
    @cross_origin(origins='http://localhost:5173', supports_credentials=True)
    def delete_scheduled_post(id):
        email = session.get('email')
        if not email:
            return jsonify({'error': 'Unauthorized'}), 401

        result = scheduled_posts.delete_one({"_id": ObjectId(id), "email": email})

        if result.deleted_count == 1:
            return jsonify({'success': True})
        else:
            return jsonify({'error': 'Post not found or unauthorized'}), 404
