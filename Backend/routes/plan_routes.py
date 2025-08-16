from flask import Blueprint # type: ignore
from controller.plan_controller import add_plan, fetch_all_plans, fetch_plan, edit_plan, remove_plan

plan_routes = Blueprint('plan_routes', __name__)

# Route for adding a new plan (POST)
plan_routes.route('/plans', methods=['POST'])(add_plan)

# Route for fetching all plans (GET)
plan_routes.route('/plans', methods=['GET'])(fetch_all_plans)

# Route for fetching a specific plan by ID (GET)
plan_routes.route('/plans/<string:plan_id>', methods=['GET'])(fetch_plan)

# Route for editing a specific plan (PUT)
plan_routes.route('/plans/<string:plan_id>', methods=['PUT'])(edit_plan)

# Route for deleting a specific plan (DELETE)
plan_routes.route('/plans/<string:plan_id>', methods=['DELETE'])(remove_plan)
