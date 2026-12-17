
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from extensions import db
from models import (
    User,
    Organisation,
    OrganisationRequirement,
    RequirementResponse
)

response_bp = Blueprint("requirement_response", __name__)


# API 1: Submit a response to an organisation requirement

@response_bp.route(
    "/requirements/<int:requirement_id>/responses",
    methods=["POST"]
)
@jwt_required()
def create_response(requirement_id):

    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id))

    if not user:
        return jsonify({"error": "User not found"}), 404

    organisation = Organisation.query.filter_by(
        user_id=user.id
    ).first()

    if not organisation:
        return jsonify({"error": "Organisation not found"}), 404

    requirement = db.session.get(
        OrganisationRequirement, requirement_id
    )

    if not requirement:
        return jsonify({"error": "Requirement not found"}), 404

    if requirement.organisation_id == organisation.id:
        return jsonify({
            "error": "You cannot respond to your own requirement"
        }), 403

    if requirement.status != "open":
        return jsonify({
            "error": "This requirement is no longer open"
        }), 400

    data = request.get_json(silent=True) or {}

    offered_quantity = data.get("offered_quantity")
    message = data.get("message")

    if offered_quantity is None or not message:
        return jsonify({
            "error": "Offered quantity and message are required"
        }), 400

    try:
        offered_quantity = float(offered_quantity)
    except (TypeError, ValueError):
        return jsonify({
            "error": "Offered quantity must be a number"
        }), 400

    if offered_quantity <= 0:
        return jsonify({
            "error": "Offered quantity must be greater than zero"
        }), 400

    existing_response = RequirementResponse.query.filter_by(
        requirement_id=requirement.id,
        organisation_id=organisation.id,
        status="pending"
    ).first()

    if existing_response:
        return jsonify({
            "error": "You already have a pending response"
        }), 409

    new_response = RequirementResponse(
        requirement_id=requirement.id,
        organisation_id=organisation.id,
        offered_quantity=offered_quantity,
        message=message.strip()
    )

    db.session.add(new_response)
    db.session.commit()

    return jsonify({
        "message": "Requirement response submitted successfully!",
        "response_id": new_response.id,
        "requirement_id": requirement.id,
        "offered_quantity": new_response.offered_quantity,
        "status": new_response.status
    }), 201


# API 2: View responses received for your own requirement

@response_bp.route(
    "/requirements/<int:requirement_id>/responses",
    methods=["GET"]
)
@jwt_required()
def get_responses(requirement_id):

    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id))

    if not user:
        return jsonify({"error": "User not found"}), 404

    organisation = Organisation.query.filter_by(
        user_id=user.id
    ).first()

    if not organisation:
        return jsonify({"error": "Organisation not found"}), 404

    requirement = db.session.get(
        OrganisationRequirement, requirement_id
    )

    if not requirement:
        return jsonify({"error": "Requirement not found"}), 404

    if requirement.organisation_id != organisation.id:
        return jsonify({
            "error": "You can only view responses to your own requirements"
        }), 403

    results = (
        db.session.query(RequirementResponse, Organisation)
        .join(
            Organisation,
            RequirementResponse.organisation_id == Organisation.id
        )
        .filter(
            RequirementResponse.requirement_id == requirement_id
        )
        .order_by(RequirementResponse.id.desc())
        .all()
    )

    responses_list = []

    for response, responder in results:
        responses_list.append({
            "response_id": response.id,
            "organisation_id": responder.id,
            "organisation_name": responder.organisation_name,
            "organisation_type": responder.organisation_type,
            "offered_quantity": response.offered_quantity,
            "message": response.message,
            "status": response.status
        })

    return jsonify({
        "message": "Requirement responses retrieved successfully",
        "total_responses": len(responses_list),
        "responses": responses_list
    }), 200

@response_bp.route(
    "/requirements/<int:requirement_id>/responses/<int:response_id>/decision",
    methods=["PUT"]
)
@jwt_required()
def decide_requirement_response(requirement_id, response_id):

    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id))

    if not user:
        return jsonify({"error": "User not found"}), 404

    organisation = Organisation.query.filter_by(
        user_id=user.id
    ).first()

    if not organisation:
        return jsonify({"error": "Organisation not found"}), 404

    requirement = db.session.get(
        OrganisationRequirement, requirement_id
    )

    if not requirement:
        return jsonify({"error": "Requirement not found"}), 404

    # Only the owner can decide which offers to accept.
    if requirement.organisation_id != organisation.id:
        return jsonify({
            "error": "You are not authorised to decide this response"
        }), 403

    response = db.session.get(
        RequirementResponse, response_id
    )

    if not response or response.requirement_id != requirement_id:
        return jsonify({"error": "Response not found"}), 404

    if response.status != "pending":
        return jsonify({
            "error": "This response has already been processed"
        }), 400

    data = request.get_json(silent=True) or {}
    decision = data.get("decision")

    if decision not in ["accepted", "rejected"]:
        return jsonify({
            "error": "Decision must be accepted or rejected"
        }), 400

    accepted_quantity = (
        db.session.query(
            db.func.coalesce(
                db.func.sum(RequirementResponse.offered_quantity),
                0
            )
        )
        .filter_by(
            requirement_id=requirement_id,
            status="accepted"
        )
        .scalar()
    )

    if decision == "accepted":

        if requirement.status != "open":
            return jsonify({
                "error": "This requirement is no longer open"
            }), 400

        if accepted_quantity + response.offered_quantity > requirement.quantity:
            return jsonify({
                "error": "This offer exceeds the remaining required quantity",
                "remaining_quantity": requirement.quantity - accepted_quantity
            }), 400

        response.status = "accepted"

        remaining_quantity = (
            requirement.quantity
            - accepted_quantity
            - response.offered_quantity
        )

        if remaining_quantity == 0:
            requirement.status = "fulfilled"

    else:
        response.status = "rejected"
        remaining_quantity = requirement.quantity - accepted_quantity

    db.session.commit()

    return jsonify({
        "message": "Requirement response " + decision + " successfully!",
        "response_id": response.id,
        "decision": response.status,
        "accepted_quantity": (
            accepted_quantity + response.offered_quantity
            if decision == "accepted"
            else accepted_quantity
        ),
        "remaining_quantity": remaining_quantity,
        "requirement_status": requirement.status
    }), 200


@response_bp.route(
    "/requirements/responses/sent",
    methods=["GET"]
)
@jwt_required()
def get_sent_responses():

    user_id = get_jwt_identity()
    organisation = Organisation.query.filter_by(
        user_id=int(user_id)
    ).first()

    if not organisation:
        return jsonify({"error": "Organisation not found"}), 404

    results = (
        db.session.query(
            RequirementResponse,
            OrganisationRequirement,
            Organisation
        )
        .join(
            OrganisationRequirement,
            RequirementResponse.requirement_id == OrganisationRequirement.id
        )
        .join(
            Organisation,
            OrganisationRequirement.organisation_id == Organisation.id
        )
        .filter(
            RequirementResponse.organisation_id == organisation.id
        )
        .order_by(RequirementResponse.id.desc())
        .all()
    )

    sent_list = []
    for resp, req, target_org in results:
        sent_list.append({
            "response_id": resp.id,
            "requirement_id": req.id,
            "requirement_title": req.title,
            "requirement_category": req.requirement_category,
            "unit": req.unit,
            "target_organisation_id": target_org.id,
            "target_organisation": target_org.organisation_name,
            "offered_quantity": resp.offered_quantity,
            "message": resp.message,
            "status": resp.status
        })

    return jsonify({
        "message": "Sent requirement offers retrieved successfully",
        "total_responses": len(sent_list),
        "responses": sent_list
    }), 200
