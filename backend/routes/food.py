
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime

from extensions import db
from models import User, FoodDonation,Organisation
import math


food_bp = Blueprint("food", __name__)


# CREATE A FOOD DONATION
@food_bp.route("/donations", methods=["POST"])
@jwt_required()
def create_donation():

    user_id = int(get_jwt_identity())

    user = db.session.get(User, user_id)

    if not user or not user.organisation:
        return jsonify({
            "error": "Organisation profile not found"
        }), 404

    data = request.get_json()

    if not isinstance(data, dict):
        return jsonify({
            "error": "Please provide valid JSON data"
        }), 400

    required_fields = [
        "food_name",
        "food_category",
        "quantity",
        "preparation_time",
        "expiry_time",
        "pickup_location"
    ]

    for field in required_fields:
        if field not in data or data[field] in (None, ""):
            return jsonify({
                "error": f"{field} is required"
            }), 400

    allowed_categories = [
        "human",
        "dog",
        "cat",
        "other_animal",
        "biogas"
    ]

    category = data["food_category"]

    if category not in allowed_categories:
        return jsonify({
            "error": "Invalid food category"
        }), 400

    try:
        quantity = float(data["quantity"])

        if quantity <= 0:
            raise ValueError

        preparation_time = datetime.fromisoformat(
            data["preparation_time"]
        )

        expiry_time = datetime.fromisoformat(
            data["expiry_time"]
        )

        if expiry_time <= preparation_time:
            return jsonify({
                "error": "Expiry time must be after preparation time"
            }), 400

        if expiry_time <= datetime.now():
            return jsonify({
                "error": "Food must not already be expired"
            }), 400

    except (ValueError, TypeError):
        return jsonify({
            "error": "Invalid quantity or date/time format"
        }), 400

    donation = FoodDonation(
        organisation_id=user.organisation.id,
        food_name=data["food_name"].strip(),
        food_category=category,
        quantity=quantity,
        preparation_time=preparation_time,
        expiry_time=expiry_time,
        description=data.get("description", ""),
        pickup_location=data["pickup_location"].strip(),
        latitude=data.get("latitude"),
        longitude=data.get("longitude")
    )

    try:
        db.session.add(donation)
        db.session.commit()

        return jsonify({
            "message": "Food donation posted successfully!",
            "donation_id": donation.id,
            "status": donation.status
        }), 201

    except Exception:
        db.session.rollback()

        return jsonify({
            "error": "Unable to create food donation"
        }), 500

# VIEW ALL AVAILABLE FOOD DONATIONS
@food_bp.route("/donations", methods=["GET"])
@jwt_required()
def get_donations():

    donations = FoodDonation.query.filter_by(
        status="available"
    ).order_by(
        FoodDonation.created_at.desc()
    ).all()

    donation_list = []

    for donation in donations:

        donation_list.append({
            "id": donation.id,
            "food_name": donation.food_name,
            "food_category": donation.food_category,
            "quantity": donation.quantity,
            "preparation_time": donation.preparation_time.isoformat(),
            "expiry_time": donation.expiry_time.isoformat(),
            "description": donation.description,
            "pickup_location": donation.pickup_location,
            "latitude": donation.latitude,
            "longitude": donation.longitude,
            "status": donation.status,
            "organisation_id": donation.organisation_id
        })

    return jsonify({
        "message": "Available food donations retrieved successfully",
        "total_donations": len(donation_list),
        "donations": donation_list
    }), 200

# VIEW ONE FOOD DONATION
@food_bp.route("/donations/<int:donation_id>", methods=["GET"])
@jwt_required()
def get_donation(donation_id):

    donation = db.session.get(FoodDonation, donation_id)

    if not donation:
        return jsonify({
            "error": "Food donation not found"
        }), 404

    return jsonify({
        "message": "Food donation retrieved successfully",
        "donation": {
            "id": donation.id,
            "food_name": donation.food_name,
            "food_category": donation.food_category,
            "quantity": donation.quantity,
            "preparation_time": donation.preparation_time.isoformat(),
            "expiry_time": donation.expiry_time.isoformat(),
            "description": donation.description,
            "pickup_location": donation.pickup_location,
            "latitude": donation.latitude,
            "longitude": donation.longitude,
            "status": donation.status,
            "organisation_id": donation.organisation_id
        }
    }), 200

# 4. View donations posted by the logged-in organisation
@food_bp.route("/my-donations", methods=["GET"])
@jwt_required()
def my_donations():

    user_id = get_jwt_identity()

    organisation = Organisation.query.filter_by(
        user_id=int(user_id)
    ).first()

    if not organisation:
        return jsonify({"error": "Organisation not found"}), 404

    donations = FoodDonation.query.filter_by(
        organisation_id=organisation.id
    ).order_by(FoodDonation.created_at.desc()).all()

    results = []

    for donation in donations:
        results.append({
            "donation_id": donation.id,
            "food_name": donation.food_name,
            "food_category": donation.food_category,
            "quantity": donation.quantity,
            "pickup_location": donation.pickup_location,
            "status": donation.status
        })

    return jsonify({
        "message": "Your donations retrieved successfully",
        "total_donations": len(results),
        "donations": results
    }), 200


# 5. Edit an existing donation
@food_bp.route("/donations/<int:donation_id>", methods=["PUT"])
@jwt_required()
def update_donation(donation_id):

    user_id = get_jwt_identity()

    organisation = Organisation.query.filter_by(
        user_id=int(user_id)
    ).first()

    if not organisation:
        return jsonify({"error": "Organisation not found"}), 404

    donation = db.session.get(FoodDonation, donation_id)

    if not donation:
        return jsonify({"error": "Donation not found"}), 404

    if donation.organisation_id != organisation.id:
        return jsonify({"error": "Not authorised"}), 403

    if donation.status != "available":
        return jsonify({"error": "Only available donations can be edited"}), 400

    data = request.get_json(silent=True) or {}

    allowed_fields = [
        "food_name",
        "food_category",
        "quantity",
        "description",
        "pickup_location"
    ]

    for field in allowed_fields:
        if field in data:
            setattr(donation, field, data[field])

    if donation.quantity <= 0:
        return jsonify({"error": "Quantity must be positive"}), 400

    db.session.commit()

    return jsonify({
        "message": "Donation updated successfully!",
        "donation_id": donation.id
    }), 200


# 6. Mark a donation as unavailable
@food_bp.route("/donations/<int:donation_id>/availability", methods=["PUT"])
@jwt_required()
def update_donation_availability(donation_id):

    user_id = get_jwt_identity()

    organisation = Organisation.query.filter_by(
        user_id=int(user_id)
    ).first()

    if not organisation:
        return jsonify({"error": "Organisation not found"}), 404

    donation = db.session.get(FoodDonation, donation_id)

    if not donation:
        return jsonify({"error": "Donation not found"}), 404

    if donation.organisation_id != organisation.id:
        return jsonify({"error": "Not authorised"}), 403

    data = request.get_json(silent=True) or {}
    status = data.get("status")

    if status not in ["available", "unavailable"]:
        return jsonify({
            "error": "Status must be available or unavailable"
        }), 400

    if donation.status == "reserved":
        return jsonify({
            "error": "Reserved donations cannot be changed here"
        }), 400

    donation.status = status
    db.session.commit()

    return jsonify({
        "message": "Donation availability updated successfully!",
        "donation_id": donation.id,
        "status": donation.status
    }), 200


# 7. Delete a donation
@food_bp.route("/donations/<int:donation_id>", methods=["DELETE"])
@jwt_required()
def delete_donation(donation_id):

    user_id = get_jwt_identity()

    organisation = Organisation.query.filter_by(
        user_id=int(user_id)
    ).first()

    if not organisation:
        return jsonify({"error": "Organisation not found"}), 404

    donation = db.session.get(FoodDonation, donation_id)

    if not donation:
        return jsonify({"error": "Donation not found"}), 404

    if donation.organisation_id != organisation.id:
        return jsonify({"error": "Not authorised"}), 403

    if donation.status == "reserved":
        return jsonify({
            "error": "Reserved donations cannot be deleted"
        }), 400

    db.session.delete(donation)
    db.session.commit()

    return jsonify({
        "message": "Donation deleted successfully!",
        "donation_id": donation_id
    }), 200

# 8. Find nearby food donations

@food_bp.route("/nearby", methods=["GET"])
@jwt_required()
def nearby_donations():

    try:
        latitude = float(request.args.get("latitude"))
        longitude = float(request.args.get("longitude"))
        radius = float(request.args.get("radius", 10))

    except (TypeError, ValueError):
        return jsonify({
            "error": "Please provide valid latitude and longitude"
        }), 400

    if not (-90 <= latitude <= 90):
        return jsonify({"error": "Invalid latitude"}), 400

    if not (-180 <= longitude <= 180):
        return jsonify({"error": "Invalid longitude"}), 400

    if not (0 < radius <= 100):
        return jsonify({"error": "Radius must be between 0 and 100 km"}), 400

    donations = FoodDonation.query.filter_by(
        status="available"
    ).all()

    nearby = []

    for donation in donations:

        if donation.latitude is None or donation.longitude is None:
            continue

        lat1 = math.radians(latitude)
        lon1 = math.radians(longitude)
        lat2 = math.radians(donation.latitude)
        lon2 = math.radians(donation.longitude)

        dlat = lat2 - lat1
        dlon = lon2 - lon1

        a = (
            math.sin(dlat / 2) ** 2
            + math.cos(lat1)
            * math.cos(lat2)
            * math.sin(dlon / 2) ** 2
        )

        distance = 6371 * 2 * math.atan2(
            math.sqrt(a),
            math.sqrt(1 - a)
        )

        if distance <= radius:
            nearby.append({
                "donation_id": donation.id,
                "food_name": donation.food_name,
                "food_category": donation.food_category,
                "quantity": donation.quantity,
                "pickup_location": donation.pickup_location,
                "latitude": donation.latitude,
                "longitude": donation.longitude,
                "distance_km": round(distance, 2)
            })

    nearby.sort(key=lambda item: item["distance_km"])

    return jsonify({
        "message": "Nearby donations retrieved successfully",
        "search_radius_km": radius,
        "total_donations": len(nearby),
        "donations": nearby
    }), 200
