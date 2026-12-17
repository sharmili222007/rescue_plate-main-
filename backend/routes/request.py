
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
import math

from extensions import db
from models import User, Organisation, FoodDonation, DonationRequest

request_bp = Blueprint("request", __name__)

DONOR_ORG_TYPES = {
    "restaurant",
    "hotel",
    "bakery",
    "supermarket",
    "individual_donor",
    "donor"
}


def _allowed_food_categories_for_org(raw_type):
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
    return ["human"]


@request_bp.route(
    "/donations/<int:donation_id>/requests",
    methods=["POST"]
)
@jwt_required()
def create_donation_request(donation_id):

    user_id = get_jwt_identity()

    user = db.session.get(User, int(user_id))

    if not user:
        return jsonify({"error": "User not found"}), 404

    organisation = Organisation.query.filter_by(
        user_id=user.id
    ).first()

    if not organisation:
        return jsonify({
            "error": "Organisation profile not found"
        }), 404

    donation = db.session.get(FoodDonation, donation_id)

    if not donation:
        return jsonify({"error": "Donation not found"}), 404

    if donation.organisation_id == organisation.id:
        return jsonify({
            "error": "You cannot request your own donation"
        }), 403

    org_type = (organisation.organisation_type or "").strip().lower()
    if org_type in DONOR_ORG_TYPES:
        return jsonify({
            "error": "Donor organisations cannot request food donations"
        }), 403

    allowed_cats = _allowed_food_categories_for_org(org_type)
    if donation.food_category not in allowed_cats:
        return jsonify({
            "error": "This food category is not permitted for your organisation type"
        }), 403

    if donation.status != "available":
        return jsonify({
            "error": "This donation is not available"
        }), 400

    data = request.get_json(silent=True) or {}

    requested_quantity = data.get("requested_quantity")
    message = str(data.get("message") or "").strip()

    if requested_quantity is None:
        return jsonify({
            "error": "Requested quantity is required"
        }), 400

    try:
        requested_quantity = float(requested_quantity)
    except (TypeError, ValueError):
        return jsonify({
            "error": "Requested quantity must be a number"
        }), 400

    if not math.isfinite(requested_quantity) or requested_quantity <= 0:
        return jsonify({
            "error": "Requested quantity must be greater than zero"
        }), 400

    if requested_quantity > donation.quantity:
        return jsonify({
            "error": "Requested quantity exceeds available quantity"
        }), 400

    existing_request = DonationRequest.query.filter(
        DonationRequest.donation_id == donation_id,
        DonationRequest.organisation_id == organisation.id,
        DonationRequest.status.in_(["pending", "accepted"])
    ).first()

    if existing_request:
        return jsonify({
            "error": "You already have an active request for this donation"
        }), 409

    new_request = DonationRequest(
        donation_id=donation.id,
        organisation_id=organisation.id,
        requested_quantity=requested_quantity,
        message=message,
        status="pending"
    )

    db.session.add(new_request)
    db.session.commit()

    return jsonify({
        "message": "Food donation request submitted successfully!",
        "request_id": new_request.id,
        "donation_id": donation.id,
        "requested_quantity": new_request.requested_quantity,
        "status": new_request.status
    }), 201

@request_bp.route("/donation-requests", methods=["GET"])
@jwt_required()
def get_donation_requests():

    user_id = get_jwt_identity()

    user = db.session.get(User, int(user_id))

    if not user:
        return jsonify({"error": "User not found"}), 404

    organisation = Organisation.query.filter_by(
        user_id=user.id
    ).first()

    if not organisation:
        return jsonify({
            "error": "Organisation profile not found"
        }), 404

    results = (
        db.session.query(
            DonationRequest,
            Organisation,
            FoodDonation
        )
        .join(
            Organisation,
            DonationRequest.organisation_id == Organisation.id
        )
        .join(
            FoodDonation,
            DonationRequest.donation_id == FoodDonation.id
        )
        .filter(
            FoodDonation.organisation_id == organisation.id
        )
        .order_by(DonationRequest.id.desc())
        .all()
    )

    requests_list = []

    for donation_request, requester, donation in results:

        requests_list.append({
            "request_id": donation_request.id,
            "donation_id": donation.id,
            "food_name": donation.food_name,
            "requested_quantity": donation_request.requested_quantity,
            "message": donation_request.message,
            "status": donation_request.status,
            "requester_organisation_id": requester.id,
            "requester_organisation": requester.organisation_name,
            "requester_type": requester.organisation_type,
            "requested_at": (
                donation_request.requested_at.isoformat()
                if donation_request.requested_at
                else None
            )
        })

    return jsonify({
        "message": "Donation requests retrieved successfully",
        "total_requests": len(requests_list),
        "requests": requests_list
    }), 200


@request_bp.route("/donation-requests/sent", methods=["GET"])
@jwt_required()
def get_sent_donation_requests():

    user_id = get_jwt_identity()

    user = db.session.get(User, int(user_id))

    if not user:
        return jsonify({"error": "User not found"}), 404

    organisation = Organisation.query.filter_by(
        user_id=user.id
    ).first()

    if not organisation:
        return jsonify({
            "error": "Organisation profile not found"
        }), 404

    results = (
        db.session.query(
            DonationRequest,
            FoodDonation,
            Organisation
        )
        .outerjoin(
            FoodDonation,
            DonationRequest.donation_id == FoodDonation.id
        )
        .outerjoin(
            Organisation,
            FoodDonation.organisation_id == Organisation.id
        )
        .filter(
            DonationRequest.organisation_id == organisation.id
        )
        .order_by(DonationRequest.id.desc())
        .all()
    )

    sent_list = []

    for donation_request, donation, donor_org in results:
        sent_list.append({
            "request_id": donation_request.id,
            "donation_id": donation_request.donation_id,
            "food_name": donation.food_name if donation else f"Item #{donation_request.donation_id} (Removed)",
            "food_category": donation.food_category if donation else None,
            "pickup_location": donation.pickup_location if donation else None,
            "image_url": donation.image_url if donation else None,
            "donor_organisation_id": donor_org.id if donor_org else None,
            "donor_organisation": donor_org.organisation_name if donor_org else None,
            "requested_quantity": donation_request.requested_quantity,
            "message": donation_request.message,
            "status": donation_request.status,
            "requested_at": (
                donation_request.requested_at.isoformat()
                if donation_request.requested_at
                else None
            )
        })

    return jsonify({
        "message": "Sent donation requests retrieved successfully",
        "total_requests": len(sent_list),
        "requests": sent_list
    }), 200

@request_bp.route(
    "/donation-requests/<int:request_id>/decision",
    methods=["PUT"]
)
@jwt_required()
def decide_donation_request(request_id):

    user_id = get_jwt_identity()

    user = db.session.get(User, int(user_id))

    if not user:
        return jsonify({"error": "User not found"}), 404

    organisation = Organisation.query.filter_by(
        user_id=user.id
    ).first()

    if not organisation:
        return jsonify({
            "error": "Organisation profile not found"
        }), 404

    donation_request = db.session.get(
        DonationRequest, request_id
    )

    if not donation_request:
        return jsonify({
            "error": "Donation request not found"
        }), 404

    donation = db.session.get(
        FoodDonation, donation_request.donation_id
    )

    if not donation:
        return jsonify({
            "error": "Food donation not found"
        }), 404

    # Only the organisation that posted the food can decide.
    if donation.organisation_id != organisation.id:
        return jsonify({
            "error": "You are not authorised to decide this request"
        }), 403

    if donation_request.status != "pending":
        return jsonify({
            "error": "This request has already been processed"
        }), 400

    data = request.get_json(silent=True) or {}
    decision = data.get("decision")

    if decision not in ["accepted", "rejected"]:
        return jsonify({
            "error": "Decision must be accepted or rejected"
        }), 400

    if decision == "accepted":

        if donation.status != "available":
            return jsonify({
                "error": "This donation is no longer available"
            }), 400

        if donation_request.requested_quantity > donation.quantity:
            return jsonify({
                "error": "Not enough food quantity is available"
            }), 400

        # Reserve the accepted quantity.
        donation.quantity -= donation_request.requested_quantity

        if donation.quantity == 0:
            donation.status = "reserved"

    donation_request.status = decision

    db.session.commit()

    return jsonify({
        "message": "Donation request " + decision + " successfully!",
        "request_id": donation_request.id,
        "decision": donation_request.status,
        "remaining_quantity": donation.quantity,
        "donation_status": donation.status
    }), 200

@request_bp.route(
    "/donation-requests/<int:request_id>/status",
    methods=["PUT"]
)
@jwt_required()
def update_request_status(request_id):

    user_id = get_jwt_identity()

    user = db.session.get(User, int(user_id))

    if not user:
        return jsonify({"error": "User not found"}), 404

    organisation = Organisation.query.filter_by(
        user_id=user.id
    ).first()

    if not organisation:
        return jsonify({
            "error": "Organisation profile not found"
        }), 404

    donation_request = db.session.get(
        DonationRequest, request_id
    )

    if not donation_request:
        return jsonify({
            "error": "Request not found"
        }), 404

    if organisation.id != donation_request.organisation_id:
        return jsonify({
            "error": "Only the requesting organisation can update collection status"
        }), 403

    if donation_request.status not in ["accepted", "collected"]:
        return jsonify({
            "error": "Request must be accepted before collection"
        }), 400

    data = request.get_json(silent=True) or {}
    new_status = data.get("status")

    allowed_transitions = {
        "accepted": ["collected"],
        "collected": ["completed"]
    }

    if new_status not in allowed_transitions.get(
        donation_request.status, []
    ):
        return jsonify({
            "error": "Invalid status transition"
        }), 400

    donation_request.status = new_status

    db.session.commit()

    return jsonify({
        "message": "Request status updated successfully!",
        "request_id": donation_request.id,
        "status": donation_request.status
    }), 200
