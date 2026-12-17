
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from extensions import db
from models import User, Organisation, OrganisationMessage

messages_bp = Blueprint("messages", __name__)


# 1. Send a message to another organisation
@messages_bp.route("/messages", methods=["POST"])
@jwt_required()
def send_message():

    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id))

    if not user:
        return jsonify({"error": "User not found"}), 404

    sender = Organisation.query.filter_by(user_id=user.id).first()

    if not sender:
        return jsonify({"error": "Organisation not found"}), 404

    data = request.get_json(silent=True) or {}

    receiver_id = data.get("receiver_id")
    subject = str(data.get("subject") or "").strip()
    message_text = str(data.get("message") or "").strip()

    if not receiver_id or not subject or not message_text:
        return jsonify({"error": "All fields are required"}), 400

    try:
        receiver_id = int(receiver_id)
    except (ValueError, TypeError):
        return jsonify({"error": "Invalid receiver ID"}), 400

    receiver = db.session.get(Organisation, receiver_id)

    if not receiver:
        return jsonify({"error": "Receiver organisation not found"}), 404

    if receiver.id == sender.id:
        return jsonify({"error": "You cannot message your own organisation"}), 400

    new_message = OrganisationMessage(
        sender_id=sender.id,
        receiver_id=receiver.id,
        subject=subject,
        message=message_text
    )

    db.session.add(new_message)
    db.session.commit()

    return jsonify({
        "message": "Message sent successfully!",
        "message_id": new_message.id
    }), 201


# 2. View received messages
@messages_bp.route("/messages/received", methods=["GET"])
@jwt_required()
def received_messages():

    user_id = get_jwt_identity()
    organisation = Organisation.query.filter_by(
        user_id=int(user_id)
    ).first()

    if not organisation:
        return jsonify({"error": "Organisation not found"}), 404

    messages = OrganisationMessage.query.filter_by(
        receiver_id=organisation.id
    ).order_by(OrganisationMessage.created_at.desc()).all()

    results = []

    for msg in messages:
        sender = db.session.get(Organisation, msg.sender_id)

        results.append({
            "message_id": msg.id,
            "sender_id": msg.sender_id,
            "sender": sender.organisation_name if sender else f"Organisation #{msg.sender_id}",
            "subject": msg.subject,
            "message": msg.message,
            "reply": msg.reply,
            "status": msg.status,
            "created_at": msg.created_at.isoformat() if msg.created_at else None
        })

    return jsonify({
        "messages": results,
        "total_messages": len(results)
    }), 200


# 3. View sent messages
@messages_bp.route("/messages/sent", methods=["GET"])
@jwt_required()
def sent_messages():

    user_id = get_jwt_identity()
    organisation = Organisation.query.filter_by(
        user_id=int(user_id)
    ).first()

    if not organisation:
        return jsonify({"error": "Organisation not found"}), 404

    messages = OrganisationMessage.query.filter_by(
        sender_id=organisation.id
    ).order_by(OrganisationMessage.created_at.desc()).all()

    results = []

    for msg in messages:
        receiver = db.session.get(Organisation, msg.receiver_id)

        results.append({
            "message_id": msg.id,
            "receiver_id": msg.receiver_id,
            "receiver": receiver.organisation_name if receiver else f"Organisation #{msg.receiver_id}",
            "subject": msg.subject,
            "message": msg.message,
            "reply": msg.reply,
            "status": msg.status,
            "created_at": msg.created_at.isoformat() if msg.created_at else None
        })

    return jsonify({
        "messages": results,
        "total_messages": len(results)
    }), 200


# 4. Reply to a received message
@messages_bp.route("/messages/<int:message_id>/reply", methods=["PUT"])
@jwt_required()
def reply_message(message_id):

    user_id = get_jwt_identity()
    organisation = Organisation.query.filter_by(
        user_id=int(user_id)
    ).first()

    if not organisation:
        return jsonify({"error": "Organisation not found"}), 404

    msg = db.session.get(OrganisationMessage, message_id)

    if not msg:
        return jsonify({"error": "Message not found"}), 404

    if msg.receiver_id != organisation.id:
        return jsonify({"error": "You are not authorised to reply"}), 403

    if msg.status == "replied":
        return jsonify({"error": "This message has already been replied to"}), 400

    data = request.get_json(silent=True) or {}
    reply_text = data.get("reply")

    if not reply_text or not reply_text.strip():
        return jsonify({"error": "Reply cannot be empty"}), 400

    msg.reply = reply_text.strip()
    msg.status = "replied"

    db.session.commit()

    return jsonify({
        "message": "Reply sent successfully!",
        "message_id": msg.id,
        "reply": msg.reply,
        "status": msg.status
    }), 200
