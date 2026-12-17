
import os
import uuid

from flask import Blueprint, request, jsonify, current_app, url_for
from flask_jwt_extended import jwt_required
from werkzeug.utils import secure_filename

uploads_bp = Blueprint("uploads", __name__)

ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "webp"}


def allowed_file(filename):
    return (
        "." in filename
        and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS
    )


@uploads_bp.route("/upload-image", methods=["POST"])
@jwt_required()
def upload_image():

    if "image" not in request.files:
        return jsonify({
            "error": "Please select an image to upload"
        }), 400

    file = request.files["image"]

    if file.filename == "":
        return jsonify({
            "error": "No image selected"
        }), 400

    if not allowed_file(file.filename):
        return jsonify({
            "error": "Only PNG, JPG, JPEG and WEBP images are allowed"
        }), 400

    upload_folder = current_app.config["UPLOAD_FOLDER"]
    os.makedirs(upload_folder, exist_ok=True)

    raw_ext = file.filename.rsplit(".", 1)[1].lower()
    original_name = secure_filename(file.filename)
    extension = (
        original_name.rsplit(".", 1)[1].lower()
        if "." in original_name
        else raw_ext
    )

    unique_filename = f"{uuid.uuid4().hex}.{extension}"

    file_path = os.path.join(upload_folder, unique_filename)
    file.save(file_path)

    return jsonify({
        "message": "Image uploaded successfully!",
        "filename": unique_filename,
        "image_url": f"/uploads/{unique_filename}"
    }), 201
