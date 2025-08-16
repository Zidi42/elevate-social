# dbconfig.py (no changes needed)
import os
from pymongo import MongoClient
import gridfs

MONGO_URI = "mongodb://localhost:27017/elevate"
SECRET_KEY = "your_secret_key"

client = MongoClient(MONGO_URI)
db = client["elevate"]
fs = gridfs.GridFS(db)

UPLOAD_FOLDER = "uploads"
ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "gif"}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS