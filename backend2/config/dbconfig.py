# dbconfig.py (updated for Cloudinary)
import os
from pymongo import MongoClient
import gridfs
import cloudinary
import cloudinary.uploader
import cloudinary.api

# MongoDB Configuration
MONGO_URI = "mongodb://localhost:27017/elevate"
SECRET_KEY = "your_secret_key"

client = MongoClient(MONGO_URI)
db = client["elevate"]
fs = gridfs.GridFS(db)  # Keep GridFS for backward compatibility

# Cloudinary Configuration
cloudinary.config(
    cloud_name = "dzqqoohu1",  # Replace with your Cloudinary cloud name
    api_key = "325179517689452",       # Replace with your Cloudinary API key
    api_secret = "v-O5JcqG4o5yfQRvmDocSZ4F97Q",  # Replace with your Cloudinary API secret
    secure = True
)

UPLOAD_FOLDER = "uploads"
ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "gif"}
ALLOWED_DOCUMENT_EXTENSIONS = {"pdf", "doc", "docx"}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def allowed_document(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_DOCUMENT_EXTENSIONS

# Helper function for Cloudinary uploads
def upload_to_cloudinary(file, public_id=None):
    """Upload a file to Cloudinary and return the URL"""
    try:
        if public_id:
            result = cloudinary.uploader.upload(file, public_id=public_id, overwrite=True)
        else:
            result = cloudinary.uploader.upload(file)
        return {
            "public_id": result["public_id"],
            "url": result["secure_url"],
            "success": True
        }
    except Exception as e:
        return {"success": False, "error": str(e)}

# Helper function to delete from Cloudinary
def delete_from_cloudinary(public_id):
    """Delete an image from Cloudinary"""
    try:
        result = cloudinary.uploader.destroy(public_id)
        return {"success": result["result"] == "ok"}
    except Exception as e:
        return {"success": False, "error": str(e)}