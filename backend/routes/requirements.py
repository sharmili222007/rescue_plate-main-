
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from extensions import db
from models import User, Organisation, OrganisationRequirement

requirements_bp = Blueprint("requirements", __name__)


ALLOWED_CATEGORIES = [
    "human",
    "dog",
    "cat",
    "other_animal",
    "biogas",
    "general"
]


@requirements_bp.route("/requirements", methods=["POST"])
@jwt_required()
def create_requirement():

    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id))

    if not user:
        return jsonify({"error": "User not found"}), 404

    organisation = Organisation.query.filter_by(
        user_id=user.id
    ).first()

    if not organisation:
        return jsonify({"error": "Organisation not found"}), 404

    data = request.get_json(silent=True) or {}

    required_fields = [
        "title",
        "requirement_category",
        "description",
        "quantity",
        "unit",
        "location"
    ]

    for field in required_fields:
        if field not in data or data[field] in [None, ""]:
            return jsonify({
                "error": field + " is required"
            }), 400

    category = data["requirement_category"].lower().strip()

    if category not in ALLOWED_CATEGORIES:
        return jsonify({
            "error": "Invalid requirement category"
        }), 400

    try:
        quantity = float(data["quantity"])
    except (TypeError, ValueError):
        return jsonify({
            "error": "Quantity must be a number"
        }), 400

    if quantity <= 0:
        return jsonify({
            "error": "Quantity must be greater than zero"
        }), 400

    requirement = OrganisationRequirement(
        organisation_id=organisation.id,
        title=data["title"].strip(),
        requirement_category=category,
        description=data["description"].strip(),
        quantity=quantity,
        unit=data["unit"].strip(),
        location=data["location"].strip()
    )

    db.session.add(requirement)
    db.session.commit()

    return jsonify({
        "message": "Organisation requirement posted successfully!",
        "requirement_id": requirement.id,
        "status": requirement.status
    }), 201


@requirements_bp.route("/requirements", methods=["GET"])
def get_requirements():

    results = (
        db.session.query(
            OrganisationRequirement,
            Organisation
        )
        .join(
            Organisation,
            OrganisationRequirement.organisation_id == Organisation.id
        )
        .filter(OrganisationRequirement.status == "open")
        .order_by(OrganisationRequirement.id.desc())
        .all()
    )

    requirements_list = []

    for requirement, organisation in results:

        requirements_list.append({
            "requirement_id": requirement.id,
            "organisation_name": organisation.organisation_name,
            "organisation_type": organisation.organisation_type,
            "title": requirement.title,
            "category": requirement.requirement_category,
            "description": requirement.description,
            "quantity": requirement.quantity,
            "unit": requirement.unit,
            "location": requirement.location,
            "status": requirement.status
        })

    return jsonify({
        "message": "Requirements retrieved successfully",
        "total_requirements": len(requirements_list),
        "requirements": requirements_list
    }), 200
