from flask import jsonify # type: ignore
from models.business_model import get_all_businesses, update_business_status

# Get all businesses
def get_all_businesses_route():
    try:
        businesses = get_all_businesses()
        for business in businesses:
            business["_id"] = str(business["_id"])
        return jsonify({"success": True, "data": businesses}), 200
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500

# Approve business
def approve_business_route(business_id):
    try:
        update_business_status(business_id, "Approved")
        return jsonify({"message": "Business approved"}), 200
    except PermissionError as e:
        return jsonify({"error": str(e)}), 403
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Reject business
def reject_business_route(business_id):
    try:
        update_business_status(business_id, "Rejected")
        return jsonify({"message": "Business rejected"}), 200
    except PermissionError as e:
        return jsonify({"error": str(e)}), 403
    except Exception as e:
        return jsonify({"error": str(e)}), 500
