
from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import create_access_token
from extensions import db
from models import User, Organisation
from flask_jwt_extended import jwt_required, get_jwt_identity

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/register", methods=["POST"])
def register():

    data = request.get_json()

    if not data:
        return jsonify({"error": "JSON data is required"}), 400

    name = str(data.get("name") or "").strip()
    email = str(data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    account_type = str(data.get("account_type") or "").strip()
    organisation_name = str(data.get("organisation_name") or "").strip()
    organisation_type = str(data.get("organisation_type") or "").strip().lower()

    if not all([name, email, password, account_type,
                organisation_name, organisation_type]):
        return jsonify({"error": "All fields are required"}), 400

    if account_type != "organisation":
        return jsonify({"error": "Invalid account type"}), 400

    if not isinstance(password, str) or len(password) < 8:
        return jsonify({"error": "Password must contain at least 8 characters"}), 400

    existing_user = User.query.filter(
        db.func.lower(User.email) == email
    ).first()

    if existing_user:
        return jsonify({"error": "Email already registered"}), 409

    try:
        user = User(
            name=name,
            email=email,
            password_hash=generate_password_hash(password),
            account_type=account_type
        )

        organisation = Organisation(
            organisation_name=organisation_name,
            organisation_type=organisation_type,
            user=user
        )

        db.session.add(user)
        db.session.add(organisation)
        db.session.commit()

        return jsonify({
            "message": "Registration successful!",
            "user_id": user.id,
            "organisation_id": organisation.id
        }), 201

    except Exception:
        db.session.rollback()
        return jsonify({"error": "Registration failed"}), 500

@auth_bp.route("/login", methods=["POST"])
def login():

    data = request.get_json()

    if not data:
        return jsonify({"error": "JSON data is required"}), 400

    email = str(data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not email or not password:
        return jsonify({
            "error": "Email and password are required"
        }), 400

    user = User.query.filter(
        db.func.lower(User.email) == email
    ).first()

    if not user or not check_password_hash(
        user.password_hash, password
    ):
        return jsonify({
            "error": "Invalid email or password"
        }), 401

    access_token = create_access_token(
        identity=str(user.id)
    )

    return jsonify({
        "message": "Login successful!",
        "access_token": access_token,
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email
        }
    }), 200

@auth_bp.route("/profile", methods=["GET"])
@jwt_required()
def profile():

    user_id = get_jwt_identity()

    user = db.session.get(User, int(user_id))

    if not user:
        return jsonify({"error": "User not found"}), 404

    return jsonify({
        "message": "Profile retrieved successfully",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "account_type": user.account_type
        }
    }), 200

