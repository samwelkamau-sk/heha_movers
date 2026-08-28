from datetime import datetime

from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from app.extensions import db
from app.models.booking import Booking
from app.models.message import Message
from app.models.mover import Mover
from app.users.model import User


messages_bp = Blueprint("messages", __name__, url_prefix="/messages")


def _current_user():
    return db.session.get(User, int(get_jwt_identity()))


def _can_access_booking(user, booking):
    """Only the booking client and that mover company's staff can converse."""
    return user and (
        user.id == booking.client_id
        or (user.role == "mover" and user.mover_id == booking.mover_id)
    )


def _booking_or_404_for_user(booking_id, user):
    booking = db.session.get(Booking, booking_id)
    if booking is None or not _can_access_booking(user, booking):
        return None
    return booking


def _conversation_dict(booking, user):
    mover = db.session.get(Mover, booking.mover_id)
    client = db.session.get(User, booking.client_id)
    latest = (
        Message.query.filter_by(booking_id=booking.id)
        .order_by(Message.created_at.desc())
        .first()
    )
    unread_count = Message.query.filter(
        Message.booking_id == booking.id,
        Message.sender_id != user.id,
        Message.read_at.is_(None),
    ).count()
    return {
        "booking_id": booking.id,
        "status": booking.status,
        "moving_date": booking.moving_date.isoformat(),
        "pickup_address": booking.pickup_address,
        "destination_address": booking.destination_address,
        "company_name": mover.company_name if mover else "Moving company",
        "company_logo_url": getattr(mover, "logo_url", None),
        "client_name": client.name if client else "Client",
        "client_avatar_url": client.avatar_url if client else None,
        "latest_message": latest.to_dict() if latest else None,
        "unread_count": unread_count,
    }


@messages_bp.get("/")
@jwt_required()
def list_conversations():
    """List booking conversations available to the signed-in party."""
    user = _current_user()
    if user is None:
        return jsonify({"error": "User not found"}), 404

    query = Booking.query
    if user.role == "mover":
        query = query.filter_by(mover_id=user.mover_id)
    elif user.role == "client":
        query = query.filter_by(client_id=user.id)
    else:
        return jsonify([]), 200

    bookings = query.order_by(Booking.updated_at.desc()).all()
    return jsonify([_conversation_dict(booking, user) for booking in bookings]), 200


@messages_bp.get("/bookings/<int:booking_id>")
@jwt_required()
def get_conversation(booking_id):
    user = _current_user()
    booking = _booking_or_404_for_user(booking_id, user)
    if booking is None:
        return jsonify({"error": "Conversation not found"}), 404

    messages = (
        Message.query.filter_by(booking_id=booking.id)
        .order_by(Message.created_at.asc())
        .all()
    )
    for message in messages:
        if message.sender_id != user.id and message.read_at is None:
            message.read_at = datetime.utcnow()
    db.session.commit()

    conversation = _conversation_dict(booking, user)
    return jsonify({
        "conversation": conversation,
        "messages": [message.to_dict() for message in messages],
    }), 200


@messages_bp.post("/bookings/<int:booking_id>")
@jwt_required()
def send_message(booking_id):
    user = _current_user()
    booking = _booking_or_404_for_user(booking_id, user)
    if booking is None:
        return jsonify({"error": "Conversation not found"}), 404

    body = ((request.get_json(silent=True) or {}).get("body") or "").strip()
    if not body:
        return jsonify({"error": "Message body is required"}), 400
    if len(body) > 2000:
        return jsonify({"error": "Message body must be 2,000 characters or fewer"}), 400

    message = Message(booking_id=booking.id, sender_id=user.id, body=body)
    db.session.add(message)
    booking.updated_at = datetime.utcnow()
    db.session.commit()
    return jsonify({"message": message.to_dict()}), 201
