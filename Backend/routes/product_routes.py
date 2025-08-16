# product_routes.py (updated)
from flask import Blueprint, jsonify, send_file
from controller.product_controller import (
    get_products, get_product, add_product, modify_product, remove_product
)
from config.dbconfig import fs
from bson import ObjectId

product_bp = Blueprint('product_bp', __name__)

product_bp.route('/products', methods=['GET'])(get_products)
product_bp.route('/products/<product_id>', methods=['GET'])(get_product)
product_bp.route('/products', methods=['POST'])(add_product)
product_bp.route('/products/<product_id>', methods=['PUT'])(modify_product)
product_bp.route('/products/<product_id>', methods=['DELETE'])(remove_product)

@product_bp.route('/image/<image_id>', methods=['GET'])
def get_image(image_id):
    try:
        file = fs.get(ObjectId(image_id))
        return send_file(file, mimetype=file.content_type)
    except Exception as e:
        return jsonify({"message": "Image not found"}), 404