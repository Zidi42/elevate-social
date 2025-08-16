from flask import Blueprint # type: ignore
from controller.business_controller import BusinessController

business_routes = Blueprint("business_routes", __name__)

# Business Routes
business_routes.route("/businesses", methods=["GET"])(BusinessController.get_all_businesses)
business_routes.route("/businesses/status", methods=["GET"])(BusinessController.get_businesses_by_status)
business_routes.route("/businesses/<business_id>/approve", methods=["PUT"])(BusinessController.approve_business)
business_routes.route("/businesses/<business_id>/reject", methods=["DELETE"])(BusinessController.reject_business)
business_routes.route("/businesses/search", methods=["GET"])(BusinessController.search_businesses)
