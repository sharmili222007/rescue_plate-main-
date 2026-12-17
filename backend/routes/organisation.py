
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from extensions import db
from models import User, Organisation
import math


organisation_bp = Blueprint(
    "organisation",
    __name__
)


# GET ORGANISATION PROFILE
@organisation_bp.route("/profile", methods=["GET"])
@jwt_required()
def get_organisation_profile():

    user_id = int(get_jwt_identity())

    user = db.session.get(User, user_id)

    if not user or not user.organisation:
        return jsonify({
            "error": "Organisation profile not found"
        }), 404

    organisation = user.organisation

    return jsonify({
        "message": "Organisation profile retrieved successfully",
        "organisation": {
            "id": organisation.id,
            "name": organisation.organisation_name,
            "type": organisation.organisation_type,
            "description": organisation.description,
            "phone": organisation.phone,
            "address": organisation.address,
            "city": organisation.city,
            "latitude": organisation.latitude,
            "longitude": organisation.longitude
        }
    }), 200


# UPDATE ORGANISATION PROFILE
@organisation_bp.route("/profile", methods=["PUT"])
@jwt_required()
def update_organisation_profile():

    user_id = int(get_jwt_identity())

    user = db.session.get(User, user_id)

    if not user or not user.organisation:
        return jsonify({
            "error": "Organisation profile not found"
        }), 404

    data = request.get_json()

    if not isinstance(data, dict) or not data:
        return jsonify({
            "error": "Please provide profile details"
        }), 400

    organisation = user.organisation

    allowed_fields = [
        "organisation_name",
        "organisation_type",
        "description",
        "phone",
        "address",
        "city"
    ]

    for field in allowed_fields:
        if field in data:
            value = data[field]

            if not isinstance(value, str):
                return jsonify({
                    "error": f"{field} must be text"
                }), 400

            value = value.strip()

            if field in ["organisation_name", "organisation_type"] and not value:
                return jsonify({
                    "error": f"{field} cannot be empty"
                }), 400

            setattr(organisation, field, value or None)

    try:
        db.session.commit()

        return jsonify({
            "message": "Organisation profile updated successfully"
        }), 200

    except Exception:
        db.session.rollback()

        return jsonify({
            "error": "Unable to update organisation profile"
        }), 500

# SAVE OR UPDATE ORGANISATION LOCATION
@organisation_bp.route("/location", methods=["PUT"])
@jwt_required()
def update_organisation_location():

    user_id = int(get_jwt_identity())
    user = db.session.get(User, user_id)

    if not user or not user.organisation:
        return jsonify({
            "error": "Organisation profile not found"
        }), 404

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "error": "Please provide latitude and longitude"
        }), 400

    if "latitude" not in data or "longitude" not in data:
        return jsonify({
            "error": "Both latitude and longitude are required"
        }), 400

    try:
        latitude = float(data["latitude"])
        longitude = float(data["longitude"])

    except (TypeError, ValueError):
        return jsonify({
            "error": "Latitude and longitude must be valid numbers"
        }), 400

    if not math.isfinite(latitude) or not math.isfinite(longitude):
        return jsonify({
            "error": "Coordinates must be finite numbers"
        }), 400

    if not -90 <= latitude <= 90:
        return jsonify({
            "error": "Latitude must be between -90 and 90"
        }), 400

    if not -180 <= longitude <= 180:
        return jsonify({
            "error": "Longitude must be between -180 and 180"
        }), 400

    organisation = user.organisation
    organisation.latitude = latitude
    organisation.longitude = longitude

    try:
        db.session.commit()

        return jsonify({
            "message": "Organisation location updated successfully!",
            "location": {
                "latitude": organisation.latitude,
                "longitude": organisation.longitude
            }
        }), 200

    except Exception:
        db.session.rollback()

        return jsonify({
            "error": "Unable to update organisation location"
        }), 500


# GET ORGANISATION LOCATION
@organisation_bp.route("/location", methods=["GET"])
@jwt_required()
def get_organisation_location():

    user_id = int(get_jwt_identity())
    user = db.session.get(User, user_id)

    if not user or not user.organisation:
        return jsonify({
            "error": "Organisation profile not found"
        }), 404

    organisation = user.organisation

    return jsonify({
        "message": "Organisation location retrieved successfully",
        "organisation_name": organisation.organisation_name,
        "address": organisation.address,
        "city": organisation.city,
        "latitude": organisation.latitude,
        "longitude": organisation.longitude
    }), 200

# GET ALL ORGANISATION LOCATIONS FOR THE MAP

@organisation_bp.route("/locations", methods=["GET"])
@jwt_required()
def get_all_organisation_locations():

    organisations = Organisation.query.filter(
        Organisation.latitude.isnot(None),
        Organisation.longitude.isnot(None)
    ).all()

    results = []

    for organisation in organisations:
        results.append({
            "organisation_id": organisation.id,
            "organisation_name": organisation.organisation_name,
            "organisation_type": organisation.organisation_type,
            "address": organisation.address,
            "city": organisation.city,
            "latitude": organisation.latitude,
            "longitude": organisation.longitude
        })

    return jsonify({
        "message": "Organisation locations retrieved successfully",
        "total_organisations": len(results),
        "organisations": results
    }), 200


# GET ALL REGISTERED ORGANISATIONS FOR MESSAGING DIRECTORY
@organisation_bp.route("/directory", methods=["GET"])
@jwt_required()
def get_organisation_directory():

    organisations = Organisation.query.order_by(
        Organisation.organisation_name.asc(),
        Organisation.id.asc()
    ).all()

    results = []
    for organisation in organisations:
        results.append({
            "organisation_id": organisation.id,
            "organisation_name": organisation.organisation_name,
            "organisation_type": organisation.organisation_type,
            "city": organisation.city
        })

    return jsonify({
        "message": "Organisation directory retrieved successfully",
        "total_organisations": len(results),
        "organisations": results
    }), 200
