
from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy import func

from extensions import db
from models import (
    Organisation,
    FoodDonation,
    DonationRequest,
    OrganisationRequirement
)

dashboard_bp = Blueprint("dashboard", __name__)


# Dashboard statistics for the logged-in organisation
@dashboard_bp.route("/dashboard", methods=["GET"])
@jwt_required()
def organisation_dashboard():

    user_id = get_jwt_identity()

    organisation = Organisation.query.filter_by(
        user_id=int(user_id)
    ).first()

    if not organisation:
        return jsonify({
            "error": "Organisation not found"
        }), 404

    organisation_id = organisation.id

    # Total donations posted
    total_donations = FoodDonation.query.filter_by(
        organisation_id=organisation_id
    ).count()

    # Currently available donations
    available_donations = FoodDonation.query.filter_by(
        organisation_id=organisation_id,
        status="available"
    ).count()

    # Total remaining quantity across this organisation's donations
    total_remaining_quantity = db.session.query(
        func.coalesce(func.sum(FoodDonation.quantity), 0)
    ).filter_by(
        organisation_id=organisation_id
    ).scalar()

    # Pending requests received for this organisation's donations
    pending_requests = db.session.query(
        DonationRequest
    ).join(
        FoodDonation,
        DonationRequest.donation_id == FoodDonation.id
    ).filter(
        FoodDonation.organisation_id == organisation_id,
        DonationRequest.status == "pending"
    ).count()

    # Requests received and accepted
    accepted_requests = db.session.query(
        DonationRequest
    ).join(
        FoodDonation,
        DonationRequest.donation_id == FoodDonation.id
    ).filter(
        FoodDonation.organisation_id == organisation_id,
        DonationRequest.status == "accepted"
    ).count()

    # Requests marked completed by recipient organisations
    completed_requests = DonationRequest.query.filter_by(
        organisation_id=organisation_id,
        status="completed"
    ).count()

    # Total requests sent by this recipient organisation
    total_requests_sent = DonationRequest.query.filter_by(
        organisation_id=organisation_id
    ).count()

    # Open requirements posted by this organisation
    open_requirements = OrganisationRequirement.query.filter_by(
        organisation_id=organisation_id,
        status="open"
    ).count()

    return jsonify({
        "message": "Dashboard statistics retrieved successfully",
        "organisation_name": organisation.organisation_name,
        "statistics": {
            "total_donations": total_donations,
            "available_donations": available_donations,
            "total_remaining_quantity_kg": round(
                float(total_remaining_quantity), 2
            ),
            "pending_requests_received": pending_requests,
            "accepted_requests_received": accepted_requests,
            "completed_requests_sent": completed_requests,
            "total_requests_sent": total_requests_sent,
            "open_requirements": open_requirements
        }
    }), 200
