# product_controller.py (updated)
from flask import request, jsonify
from models.product_model import (
    get_all_products, get_product_by_id, insert_product, 
    update_product_by_id, delete_product_by_id
)
from config.dbconfig import fs
from bson import ObjectId

def get_products():
    """Get all products for current user"""
    email = request.args.get("email")  # Get email from query parameters
    if not email:
        return jsonify({"error": "Email not provided"}), 400
    products = get_all_products(email)
    return jsonify(products), 200

def get_product(product_id):
    """Get single product"""
    email = request.args.get("email")  # Get email from query parameters
    if not email:
        return jsonify({"error": "Email not provided"}), 400
    product = get_product_by_id(product_id, email)
    if product:
        return jsonify(product), 200
    return jsonify({"message": "Product not found"}), 404

def add_product():
    """Add new product"""
    email = request.form.get("email")  # Get email from form data
    if not email:
        return jsonify({"error": "Email not provided"}), 400
        
    data = request.form.to_dict()
    image = request.files.get("image")
    
    if image:
        file_id = fs.put(image, filename=image.filename, content_type=image.content_type)
        data["image"] = str(file_id)
    
    data["owner_email"] = email
    inserted_id = insert_product(data)
    if inserted_id:
        return jsonify({"message": "Product added", "id": inserted_id}), 201
    return jsonify({"message": "Failed to add product"}), 500

def modify_product(product_id):
    """Update product"""
    email = request.form.get("email")  # Get email from form data
    if not email:
        return jsonify({"error": "Email not provided"}), 400
        
    data = request.form.to_dict()
    image = request.files.get("image")

    if image:
        product = get_product_by_id(product_id, email)
        if product and product.get("image"):
            try:
                fs.delete(ObjectId(product["image"]))
            except Exception as e:
                print(f"Error deleting image: {e}")
        
        file_id = fs.put(image, filename=image.filename, content_type=image.content_type)
        data["image"] = str(file_id)
    
    success = update_product_by_id(product_id, data, email)
    if success:
        return jsonify({"message": "Product updated"}), 200
    return jsonify({"message": "Update failed"}), 400

def remove_product(product_id):
    """Delete product"""
    email = request.args.get("email")  # Get email from query parameters
    if not email:
        return jsonify({"error": "Email not provided"}), 400
        
    product = get_product_by_id(product_id, email)
    if product and product.get("image"):
        try:
            fs.delete(ObjectId(product["image"]))
        except Exception as e:
            print(f"Error deleting image: {e}")
    
    success = delete_product_by_id(product_id, email)
    if success:
        return jsonify({"message": "Product deleted"}), 200
    return jsonify({"message": "Product not found"}), 404