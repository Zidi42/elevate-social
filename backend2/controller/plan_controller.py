from flask import request, jsonify # type: ignore
from models.plan_model import insert_plan, get_all_plans, get_plan_by_id, update_plan, delete_plan

# Add a new plan
def add_plan():
    data = request.json
    # Check if all required fields are present
    if not all(key in data for key in ('name', 'numberOfPosts', 'duration', 'price')):
        return jsonify({'error': 'Missing fields'}), 400
    result = insert_plan(data)  # Insert the plan into the database
    return jsonify({'message': 'Plan added successfully', 'id': str(result.inserted_id)}), 201

# Fetch all plans
def fetch_all_plans():
    plans = get_all_plans()  # Get all plans from the database
    return jsonify([{**plan, '_id': str(plan['_id'])} for plan in plans])

# Fetch a specific plan by its custom ID
def fetch_plan(plan_id):
    plan = get_plan_by_id(plan_id)  # Get plan by custom ID
    if plan:
        plan['_id'] = str(plan['_id'])
        return jsonify(plan)
    return jsonify({'error': 'Plan not found'}), 404

# Edit a specific plan
def edit_plan(plan_id):
    data = request.json
    update_count = update_plan(plan_id, data)  # Update the plan
    if update_count > 0:
        return jsonify({'message': 'Plan updated successfully'})
    return jsonify({'error': 'Plan not found or no changes made'}), 404

# Remove a plan by its custom ID
def remove_plan(plan_id):
    delete_count = delete_plan(plan_id)  # Delete the plan
    if delete_count > 0:
        return jsonify({'message': 'Plan deleted successfully'})
    return jsonify({'error': 'Plan not found'}), 404
