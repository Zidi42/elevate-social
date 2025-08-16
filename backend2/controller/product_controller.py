# product_controller.py (updated for Cloudinary)
from flask import request, jsonify
from models.product_model import (
    get_all_products, get_product_by_id, insert_product, 
    update_product_by_id, delete_product_by_id
)
from config.dbconfig import fs, allowed_file, upload_to_cloudinary, delete_from_cloudinary
from bson import ObjectId
import os
import uuid

def get_products():
    """Get all products for current user"""
    email = request.args.get("email")  # Get email from query parameters
    category = request.args.get("category")  # Get category from query parameters
    subcategory = request.args.get("subcategory")  # Get subcategory from query parameters
    
    if not email:
        return jsonify({"error": "Email not provided"}), 400
    
    products = get_all_products(email, category, subcategory)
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
        # Generate a unique public_id for Cloudinary
        public_id = f"product_{uuid.uuid4().hex}"
        
        # Upload to Cloudinary
        upload_result = upload_to_cloudinary(image, public_id)
        
        if upload_result["success"]:
            # Store both public_id and URL in the database
            data["image"] = upload_result["public_id"]
            data["image_url"] = upload_result["url"]
        else:
            # Fallback to GridFS if Cloudinary upload fails
            file_id = fs.put(image, filename=image.filename, content_type=image.content_type)
            data["image"] = str(file_id)
    
    # Ensure category is set
    if "category" not in data or not data["category"]:
        data["category"] = "General"
    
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
        if product:
            # Delete old image if it exists
            if product.get("image"):
                # Check if it's a Cloudinary image (has public_id format)
                if "_" in product["image"] and not product["image"].startswith("ObjectId"):
                    # Delete from Cloudinary
                    delete_from_cloudinary(product["image"])
                else:
                    # It's a GridFS image
                    try:
                        fs.delete(ObjectId(product["image"]))
                    except Exception as e:
                        print(f"Error deleting image from GridFS: {e}")
        
            # Generate a unique public_id for Cloudinary
            public_id = f"product_{uuid.uuid4().hex}"
            
            # Upload to Cloudinary
            upload_result = upload_to_cloudinary(image, public_id)
            
            if upload_result["success"]:
                # Store both public_id and URL in the database
                data["image"] = upload_result["public_id"]
                data["image_url"] = upload_result["url"]
            else:
                # Fallback to GridFS if Cloudinary upload fails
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
    if product:
        # Delete image if it exists
        if product.get("image"):
            # Check if it's a Cloudinary image (has public_id format)
            if "_" in product["image"] and not product["image"].startswith("ObjectId"):
                # Delete from Cloudinary
                delete_from_cloudinary(product["image"])
            else:
                # It's a GridFS image
                try:
                    fs.delete(ObjectId(product["image"]))
                except Exception as e:
                    print(f"Error deleting image from GridFS: {e}")
    
    success = delete_product_by_id(product_id, email)
    if success:
        return jsonify({"message": "Product deleted"}), 200
    return jsonify({"message": "Product not found"}), 404

def update_product_image(product_id):
    """Update product image"""
    email = request.form.get("email")  # Get email from form data
    if not email:
        return jsonify({"error": "Email not provided"}), 400
    
    image = request.files.get("image")
    if not image:
        return jsonify({"error": "No image provided"}), 400
    
    product = get_product_by_id(product_id, email)
    if not product:
        return jsonify({"message": "Product not found"}), 404
    
    # Delete old image if exists
    if product.get("image"):
        # Check if it's a Cloudinary image (has public_id format)
        if "_" in product["image"] and not product["image"].startswith("ObjectId"):
            # Delete from Cloudinary
            delete_from_cloudinary(product["image"])
        else:
            # It's a GridFS image
            try:
                fs.delete(ObjectId(product["image"]))
            except Exception as e:
                print(f"Error deleting image from GridFS: {e}")
    
    # Generate a unique public_id for Cloudinary
    public_id = f"product_{uuid.uuid4().hex}"
    
    # Upload to Cloudinary
    upload_result = upload_to_cloudinary(image, public_id)
    
    if upload_result["success"]:
        # Update product with new image ID and URL
        update_data = {
            "image": upload_result["public_id"],
            "image_url": upload_result["url"]
        }
        success = update_product_by_id(product_id, update_data, email)
        if success:
            return jsonify({
                "message": "Product image updated", 
                "image_id": upload_result["public_id"],
                "image_url": upload_result["url"]
            }), 200
    else:
        # Fallback to GridFS if Cloudinary upload fails
        file_id = fs.put(image, filename=image.filename, content_type=image.content_type)
        success = update_product_by_id(product_id, {"image": str(file_id)}, email)
        if success:
            return jsonify({"message": "Product image updated", "image_id": str(file_id)}), 200
    
    return jsonify({"message": "Update failed"}), 400

# Add this function to handle secondary image updates

def update_secondary_image(product_id):
    """Update product secondary image"""
    email = request.form.get("email")  # Get email from form data
    if not email:
        return jsonify({"error": "Email not provided"}), 400
    
    image = request.files.get("image")
    if not image:
        return jsonify({"error": "No image provided"}), 400
    
    product = get_product_by_id(product_id, email)
    if not product:
        return jsonify({"message": "Product not found"}), 404
    
    # Delete old secondary image if exists
    if product.get("secondary_image"):
        # Check if it's a Cloudinary image (has public_id format)
        if "_" in product["secondary_image"] and not product["secondary_image"].startswith("ObjectId"):
            # Delete from Cloudinary
            delete_from_cloudinary(product["secondary_image"])
        else:
            # It's a GridFS image
            try:
                fs.delete(ObjectId(product["secondary_image"]))
            except Exception as e:
                print(f"Error deleting secondary image from GridFS: {e}")
    
    # Generate a unique public_id for Cloudinary
    public_id = f"secondary_{uuid.uuid4().hex}"
    
    # Upload to Cloudinary
    upload_result = upload_to_cloudinary(image, public_id)
    
    if upload_result["success"]:
        # Update product with new secondary image ID and URL
        update_data = {
            "secondary_image": upload_result["public_id"],
            "secondary_image_url": upload_result["url"]
        }
        success = update_product_by_id(product_id, update_data, email)
        if success:
            return jsonify({
                "message": "Product secondary image updated", 
                "secondary_image_id": upload_result["public_id"],
                "secondary_image_url": upload_result["url"]
            }), 200
    else:
        # Fallback to GridFS if Cloudinary upload fails
        file_id = fs.put(image, filename=image.filename, content_type=image.content_type)
        success = update_product_by_id(product_id, {"secondary_image": str(file_id)}, email)
        if success:
            return jsonify({"message": "Product secondary image updated", "secondary_image_id": str(file_id)}), 200
    
    return jsonify({"message": "Update failed"}), 400