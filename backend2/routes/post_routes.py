
# routes/post_routes.py
from flask import Blueprint # type: ignore
from controller.post_controller import (
    create_post_controller, get_all_posts_controller,
    get_post_by_id_controller, update_post_controller,
    delete_post_controller
)

post_routes = Blueprint('post_routes', __name__)

@post_routes.route('/api/post', methods=['POST'])
def create_post():
    return create_post_controller()

@post_routes.route('/api/posts', methods=['GET'])
def get_posts():
    return get_all_posts_controller()

@post_routes.route('/api/post/<post_id>', methods=['GET'])
def get_post(post_id):
    return get_post_by_id_controller(post_id)

@post_routes.route('/api/post/<post_id>', methods=['PUT'])
def update_post(post_id):
    return update_post_controller(post_id)

@post_routes.route('/api/post/<post_id>', methods=['DELETE'])
def delete_post(post_id):
    return delete_post_controller(post_id)
