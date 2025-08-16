from flask import request, jsonify
from datetime import datetime, timedelta, timezone
from bson import ObjectId
from flask_cors import cross_origin
from config.dbconfig import db

scheduled_posts = db['scheduled']
PKT = timezone(timedelta(hours=5))

def create_post_routes(app):

    @app.route('/api/schedule-post', methods=['POST', 'OPTIONS'])
    @cross_origin(origins='http://localhost:5173', supports_credentials=True)
    def schedule_post():
        data = request.get_json()
        if not data:
            return jsonify({'error': 'Missing JSON body'}), 400

        email = data.get('email')
        if not email:
            return jsonify({'error': 'Email is required'}), 400

        # Support both single destination_id and array of destination_ids
        destination_ids = data.get('destination_ids', [])
        single_destination_id = data.get('destination_id')
        
        if single_destination_id and not destination_ids:
            destination_ids = [single_destination_id]
            
        if not destination_ids:
            return jsonify({'error': 'No destination IDs provided'}), 400

        required_fields = ['message', 'scheduled_time']
        if not all(field in data for field in required_fields):
            return jsonify({'error': 'Missing required fields'}), 400

        try:
            scheduled_time = datetime.fromisoformat(data['scheduled_time'])
            if scheduled_time.tzinfo is None:
                scheduled_time = scheduled_time.replace(tzinfo=PKT).astimezone(timezone.utc)
        except Exception:
            return jsonify({'error': 'Invalid scheduled_time format'}), 400

        now = datetime.utcnow().replace(tzinfo=timezone.utc)

        if scheduled_time < now:
            return jsonify({'error': 'Cannot schedule posts in the past'}), 400
        if scheduled_time > now + timedelta(days=30):
            return jsonify({'error': 'Cannot schedule posts more than 30 days ahead'}), 400

        # Create a scheduled post for each destination
        scheduled_ids = []
        for destination_id in destination_ids:
            post_doc = {
                "email": email,
                "destination_id": destination_id,
                "message": data["message"],
                "image_url": data.get("image_url"),
                "scheduled_time": scheduled_time,
                "pages": data.get("pages", []),
                "instagram_accounts": data.get("instagram_accounts", []),
                "status": "pending",
                "created_at": now
            }

            result = scheduled_posts.insert_one(post_doc)
            scheduled_ids.append(str(result.inserted_id))

        return jsonify({
            'success': True, 
            'message': 'Posts scheduled successfully',
            'scheduled_ids': scheduled_ids
        })

    @app.route('/api/get-scheduled-posts', methods=['GET', 'OPTIONS'])
    @cross_origin(origins='http://localhost:5173', supports_credentials=True)
    def get_scheduled_posts():
        email = request.args.get('email')
        if not email:
            return jsonify({'error': 'Email is required'}), 400

        posts = list(scheduled_posts.find({"email": email}))
        for post in posts:
            post['_id'] = str(post['_id'])
        return jsonify({'scheduled_posts': posts})

    @app.route('/api/update-scheduled-post/<id>', methods=['PUT', 'OPTIONS'])
    @cross_origin(origins='http://localhost:5173', supports_credentials=True)
    def update_scheduled_post(id):
        data = request.get_json()
        if not data:
            return jsonify({'error': 'Missing JSON body'}), 400

        email = data.get('email')
        if not email:
            return jsonify({'error': 'Email is required'}), 400

        update_fields = {}

        if 'message' in data:
            update_fields['message'] = data['message']
        if 'image_url' in data:
            update_fields['image_url'] = data['image_url']
        if 'scheduled_time' in data:
            try:
                new_time = datetime.fromisoformat(data['scheduled_time'])
                if new_time.tzinfo is None:
                    new_time = new_time.replace(tzinfo=PKT).astimezone(timezone.utc)
                now = datetime.utcnow().replace(tzinfo=timezone.utc)
                if new_time < now:
                    return jsonify({'error': 'Cannot schedule in the past'}), 400
                if new_time > now + timedelta(days=30):
                    return jsonify({'error': 'Schedule too far in future'}), 400
                update_fields['scheduled_time'] = new_time
            except Exception:
                return jsonify({'error': 'Invalid date format'}), 400
        if 'pages' in data:
            update_fields['pages'] = data['pages']
        if 'instagram_accounts' in data:
            update_fields['instagram_accounts'] = data['instagram_accounts']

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
        email = request.args.get('email')
        if not email:
            return jsonify({'error': 'Email is required'}), 400

        result = scheduled_posts.delete_one({"_id": ObjectId(id), "email": email})

        if result.deleted_count == 1:
            return jsonify({'success': True})
        else:
            return jsonify({'error': 'Post not found or unauthorized'}), 404
