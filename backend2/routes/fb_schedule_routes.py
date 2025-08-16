from flask import Blueprint # type: ignore
from controller.schedule_controller import schedule_post_controller

fb_schedule_routes = Blueprint('fb_schedule_routes', __name__)

@fb_schedule_routes.route('/api/schedule-post', methods=['POST'])
def schedule_post():
    return schedule_post_controller()
