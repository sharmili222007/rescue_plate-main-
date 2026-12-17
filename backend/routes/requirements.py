
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
import math

from extensions import db
from models import User, Organisation, OrganisationRequirement, RequirementResponse

requirements_bp = Blueprint("requirements", __name__)


ALLOWED_CATEGORIES = [
    "human",
    "dog",
    "cat",
    "other_animal",
    "biogas",
    "general"
]

DONOR_ORG_TYPES = {
    "restaurant",
    "hotel",
    "bakery",
    "supermarket",
    "individual_donor",
    "donor"
}


def _allowed_requirement_categories_for_org(raw_type):
    t = (raw_type or "").strip().lower()
    if t in DONOR_ORG_TYPES:
        return []
    if t in ("biogas_plant", "biogas"):
        return ["biogas"]
    if t == "dog_shelter":
        return ["dog"]
    if t == "cat_shelter":
        return ["cat"]
    if t == "cow_shelter":
        return ["other_animal"]
    if t == "animal_shelter":
        return ["dog", "cat", "other_animal"]
    return ["human", "general"]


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

    org_type = (organisation.organisation_type or "").strip().lower()
    if org_type in DONOR_ORG_TYPES:
        return jsonify({
            "error": "Donor organisations cannot post food requirements"
        }), 403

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
        val = data.get(field)
        if val is None or (isinstance(val, str) and not val.strip()) or not isinstance(val, (str, int, float)):
            return jsonify({
                "error": field + " is required"
            }), 400

    category = str(data["requirement_category"]).lower().strip()

    if category not in ALLOWED_CATEGORIES:
        return jsonify({
            "error": "Invalid requirement category"
        }), 400

    allowed_for_role = _allowed_requirement_categories_for_org(org_type)
    if category not in allowed_for_role:
        return jsonify({
            "error": "This requirement category is not permitted for your organisation type"
        }), 403

    try:
        quantity = float(data["quantity"])
    except (TypeError, ValueError):
        return jsonify({
            "error": "Quantity must be a number"
        }), 400

    if not math.isfinite(quantity) or quantity <= 0:
        return jsonify({
            "error": "Quantity must be greater than zero"
        }), 400

    requirement = OrganisationRequirement(
        organisation_id=organisation.id,
        title=str(data["title"]).strip(),
        requirement_category=category,
        description=str(data["description"]).strip(),
        quantity=quantity,
        unit=str(data["unit"]).strip(),
        location=str(data["location"]).strip()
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
            "organisation_id": organisation.id,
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


@requirements_bp.route("/requirements/my", methods=["GET"])
@jwt_required()
def get_my_requirements():

    user_id = get_jwt_identity()
    organisation = Organisation.query.filter_by(
        user_id=int(user_id)
    ).first()

    if not organisation:
        return jsonify({"error": "Organisation not found"}), 404

    requirements = OrganisationRequirement.query.filter_by(
        organisation_id=organisation.id
    ).order_by(OrganisationRequirement.id.desc()).all()

    requirements_list = []
    for req in requirements:
        pending_count = RequirementResponse.query.filter_by(
            requirement_id=req.id,
            status="pending"
        ).count()
        total_offers = RequirementResponse.query.filter_by(
            requirement_id=req.id
        ).count()
        requirements_list.append({
            "requirement_id": req.id,
            "organisation_id": organisation.id,
            "organisation_name": organisation.organisation_name,
            "organisation_type": organisation.organisation_type,
            "title": req.title,
            "category": req.requirement_category,
            "description": req.description,
            "quantity": req.quantity,
            "unit": req.unit,
            "location": req.location,
            "status": req.status,
            "pending_offers": pending_count,
            "total_offers": total_offers
        })

    return jsonify({
        "message": "Your requirements retrieved successfully",
        "total_requirements": len(requirements_list),
        "requirements": requirements_list
    }), 200
