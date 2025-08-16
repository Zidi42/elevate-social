# product_routes.py (updated for Cloudinary)
from flask import Blueprint, jsonify, send_file, request, redirect
from controller.product_controller import (
    get_products, get_product, add_product, modify_product, remove_product, update_product_image, update_secondary_image
)
from config.dbconfig import fs
from bson import ObjectId
from models.product_model import get_product_by_id, get_all_products

product_bp = Blueprint('product_bp', __name__)

product_bp.route('/products', methods=['GET'])(get_products)
product_bp.route('/products/<product_id>', methods=['GET'])(get_product)
product_bp.route('/products', methods=['POST'])(add_product)
product_bp.route('/products/<product_id>', methods=['PUT'])(modify_product)
product_bp.route('/products/<product_id>', methods=['DELETE'])(remove_product)

# New route for updating product image
product_bp.route('/<product_id>/image', methods=['PUT'])(update_product_image)

@product_bp.route('/image/<image_id>', methods=['GET'])
def get_image(image_id):
    try:
        # First, check if this is a product ID and the product has an image_url
        email = request.args.get("email")
        if email:
            product = get_product_by_id(image_id, email)
            if product and product.get("image_url"):
                return redirect(product["image_url"])
        
        # Check if this is a Cloudinary public_id (they start with "product_")
        if image_id.startswith("product_"):
            # For Cloudinary images, redirect to the Cloudinary URL
            cloudinary_url = f"https://res.cloudinary.com/dzqqoohu1/image/upload/{image_id}"
            return redirect(cloudinary_url)
        
        # If not a product ID or Cloudinary ID, try to get from GridFS
        file = fs.get(ObjectId(image_id))
        return send_file(file, mimetype=file.content_type)
    except Exception as e:
        return jsonify({"message": f"Image not found: {str(e)}"}), 404

# New route to get image URL
@product_bp.route('/image_url/<image_id>', methods=['GET'])
def get_image_url(image_id):
    try:
        # Check if this is a product ID
        email = request.args.get("email")
        if email:
            product = get_product_by_id(image_id, email)
            if product and product.get("image_url"):
                return jsonify({"image_url": product["image_url"]}), 200
            elif product and product.get("image"):
                # If it's a GridFS image, construct URL
                image_url = f"{request.host_url.rstrip('/')}/product/image/{product['image']}"
                return jsonify({"image_url": image_url}), 200
        
        return jsonify({"message": "Image URL not found"}), 404
    except Exception as e:
        return jsonify({"message": f"Error: {str(e)}"}), 500

# New route to get products by category
@product_bp.route('/user/<email>', methods=['GET'])
def get_user_products(email):
    category = request.args.get("category")
    subcategory = request.args.get("subcategory")
    products = get_all_products(email, category, subcategory)
    return jsonify(products), 200

# Add this route
product_bp.route('/<product_id>/secondary-image', methods=['PUT'])(update_secondary_image)

# Add this route to get secondary image
@product_bp.route('/secondary-image/<image_id>', methods=['GET'])
def get_secondary_image(image_id):
    try:
        # First, check if this is a product ID and the product has a secondary_image_url
        email = request.args.get("email")
        if email:
            product = get_product_by_id(image_id, email)
            if product and product.get("secondary_image_url"):
                return redirect(product["secondary_image_url"])
        
        # Check if this is a Cloudinary public_id (they start with "secondary_")
        if image_id.startswith("secondary_"):
            # For Cloudinary images, redirect to the Cloudinary URL
            cloudinary_url = f"https://res.cloudinary.com/dzqqoohu1/image/upload/{image_id}"
            return redirect(cloudinary_url)
        
        # If not a product ID or Cloudinary ID, try to get from GridFS
        file = fs.get(ObjectId(image_id))
        return send_file(file, mimetype=file.content_type)
    except Exception as e:
        return jsonify({"message": f"Image not found: {str(e)}"}), 404