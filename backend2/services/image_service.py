import os
from werkzeug.utils import secure_filename
from config.dbconfig import UPLOAD_FOLDER, allowed_file

def save_image(file):
    """Save the uploaded image and return the relative path."""
    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        filepath = os.path.join(UPLOAD_FOLDER, filename)
        file.save(filepath)
        return filepath
    return None
