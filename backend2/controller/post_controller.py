
# controller/post_controllers.py
from flask import request, jsonify # type: ignore
from models.post_model import (
    save_post, get_all_posts, get_post_by_id,
    update_post, delete_post, get_posts_by_email
)

def create_post_controller():
    try:
        data = request.get_json()
        if 'email' not in data:
            return jsonify({'error': 'Missing email in request'}), 400
        post_id = save_post(data)
        return jsonify({'message': 'Post created', 'post_id': post_id}), 201
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def get_all_posts_controller():
    try:
        email = request.args.get('email')
        if email:
            posts = get_posts_by_email(email)
        else:
            posts = get_all_posts()
        return jsonify(posts), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def get_post_by_id_controller(post_id):
    try:
        post = get_post_by_id(post_id)
        if post:
            return jsonify(post), 200
        return jsonify({'error': 'Post not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def update_post_controller(post_id):
    try:
        data = request.get_json()
        success = update_post(post_id, data)
        if success:
            return jsonify({'message': 'Post updated successfully'}), 200
        return jsonify({'error': 'Post not found or no changes made'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def delete_post_controller(post_id):
    try:
        success = delete_post(post_id)
        if success:
            return jsonify({'message': 'Post deleted successfully'}), 200
        return jsonify({'error': 'Post not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500