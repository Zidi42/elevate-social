from flask import Blueprint
from controller.admin_controller import admin_login, create_admin, admin_required

# Initialize Blueprint
admin_routes = Blueprint("admin_routes", __name__)

# Admin Authentication Routes
admin_routes.route("/login", methods=["POST"])(admin_login)
admin_routes.route("/create", methods=["POST"])(create_admin)

# Example of a protected admin route
@admin_routes.route("/dashboard", methods=["GET"])
@admin_required
def admin_dashboard():
    return {"message": "Admin dashboard data"}