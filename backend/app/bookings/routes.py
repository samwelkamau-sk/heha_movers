from datetime import datetime

from flask import Blueprint, jsonify, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from app.extensions import db
from app.maps.service import calculate_distance
from app.models.booking import Booking
from app.models.message import Message


bookings_bp = Blueprint(
    "bookings",
    __name__,
    url_prefix="/bookings"
)


def booking_to_dict(booking):
    """Convert a Booking model into a JSON-friendly dictionary."""
    return booking.to_dict()


@bookings_bp.post("/")
@jwt_required()
def create_booking():
    """
    Create a booking for the currently authenticated user.
    The client_id comes from the JWT token.
    """

    data = request.get_json()

    if not data:
        return jsonify({
            "error": "Request body is required"
        }), 400

    required_fields = [
        "mover_id",
        "moving_date",
        "pickup_address",
        "destination_address",
    ]

    missing_fields = [
        field
        for field in required_fields
        if not data.get(field)
    ]

    if missing_fields:
        return jsonify({
            "error": "Missing required fields",
            "fields": missing_fields
        }), 400

    try:
        moving_date = datetime.strptime(
            data["moving_date"],
            "%Y-%m-%d"
        ).date()
    except (ValueError, TypeError):
        return jsonify({
            "error": "moving_date must use YYYY-MM-DD format"
        }), 400

    client_id = int(get_jwt_identity())

    booking = Booking(
        client_id=client_id,
        mover_id=data["mover_id"],
        moving_date=moving_date,
        status="pending",
        pickup_location_name=data.get("pickup_location_name"),
        pickup_address=data["pickup_address"],
        pickup_latitude=data.get("pickup_latitude"),
        pickup_longitude=data.get("pickup_longitude"),
        destination_location_name=data.get("destination_location_name"),
        destination_address=data["destination_address"],
        destination_latitude=data.get("destination_latitude"),
        destination_longitude=data.get("destination_longitude"),
        quote_total=data.get("quote_total"),
        distance_km=data.get("distance_km"),
        estimated_hours=data.get("estimated_hours"),
        inventory_summary=data.get("inventory_summary"),
    )

    db.session.add(booking)
    db.session.flush()

    message_body = data.get("message") or (
        "New quote request submitted. Please review the move details "
        "and send availability or next steps."
    )
    db.session.add(Message(
        booking_id=booking.id,
        sender_id=client_id,
        body=message_body,
    ))
    db.session.commit()

    return jsonify({
        "message": "Booking created successfully",
        "booking": booking_to_dict(booking)
    }), 201


@bookings_bp.get("/")
@jwt_required()
def get_bookings():
    """
    Return only bookings belonging to the authenticated user.
    """

    client_id = int(get_jwt_identity())

    bookings = (
        Booking.query
        .filter_by(client_id=client_id)
        .order_by(Booking.created_at.desc())
        .all()
    )

    return jsonify([
        booking_to_dict(booking)
        for booking in bookings
    ]), 200


@bookings_bp.get("/<int:booking_id>")
@jwt_required()
def get_booking(booking_id):
    """
    Get one booking belonging to the authenticated user.
    """

    client_id = int(get_jwt_identity())

    booking = (
        Booking.query
        .filter_by(
            id=booking_id,
            client_id=client_id
        )
        .first()
    )

    if booking is None:
        return jsonify({
            "error": "Booking not found"
        }), 404

    return jsonify({
        "booking": booking_to_dict(booking)
    }), 200


@bookings_bp.patch("/<int:booking_id>")
@jwt_required()
def update_booking(booking_id):
    """
    Update the moving date or status of a user's booking.
    """

    client_id = int(get_jwt_identity())

    booking = (
        Booking.query
        .filter_by(
            id=booking_id,
            client_id=client_id
        )
        .first()
    )

    if booking is None:
        return jsonify({
            "error": "Booking not found"
        }), 404

    data = request.get_json()

    if not data:
        return jsonify({
            "error": "Request body is required"
        }), 400

    allowed_statuses = {
        "pending",
        "confirmed",
        "in_progress",
        "completed",
        "cancelled",
    }

    if "status" in data:
        if data["status"] not in allowed_statuses:
            return jsonify({
                "error": "Invalid booking status",
                "allowed_statuses": sorted(allowed_statuses)
            }), 400

        booking.status = data["status"]

    if "moving_date" in data:
        try:
            booking.moving_date = datetime.strptime(
                data["moving_date"],
                "%Y-%m-%d"
            ).date()
        except (ValueError, TypeError):
            return jsonify({
                "error": "moving_date must use YYYY-MM-DD format"
            }), 400

    db.session.commit()

    return jsonify({
        "message": "Booking updated successfully",
        "booking": booking_to_dict(booking)
    }), 200


@bookings_bp.get("/<int:booking_id>/distance")
@jwt_required()
def get_booking_distance(booking_id):
    """
    Calculate the distance between the pickup and destination
    of a booking belonging to the authenticated user.
    """

    client_id = int(get_jwt_identity())

    booking = (
        Booking.query
        .filter_by(
            id=booking_id,
            client_id=client_id
        )
        .first()
    )

    if booking is None:
        return jsonify({
            "error": "Booking not found"
        }), 404

    try:
        distance_km = calculate_distance(
            booking.pickup_latitude,
            booking.pickup_longitude,
            booking.destination_latitude,
            booking.destination_longitude,
        )
    except ValueError as error:
        return jsonify({
            "error": str(error)
        }), 400

    return jsonify({
        "booking_id": booking.id,
        "pickup_address": booking.pickup_address,
        "destination_address": booking.destination_address,
        "distance_km": distance_km,
    }), 200


@bookings_bp.patch("/<int:booking_id>/location")
@jwt_required()
def update_driver_location(booking_id):
    """
    Update the live GPS location for the driver assigned to a booking.
    Only the assigned mover (or an admin) may update this.
    """
    user_id = int(get_jwt_identity())
    booking = Booking.query.get_or_404(booking_id)

    if booking is None:
        return jsonify({"error": "Booking not found"}), 404

    data = request.get_json(silent=True) or {}

    latitude = data.get("latitude")
    longitude = data.get("longitude")

    if latitude is None or longitude is None:
        return jsonify({"error": "latitude and longitude are required"}), 400

    try:
        latitude = float(latitude)
        longitude = float(longitude)
    except (TypeError, ValueError):
        return jsonify({"error": "latitude and longitude must be valid numbers"}), 400

    if not -90 <= latitude <= 90 or not -180 <= longitude <= 180:
        return jsonify({"error": "Invalid coordinates"}), 400

    from app.users.model import User
    user = User.query.get(user_id)
    if user is None:
        return jsonify({"error": "User not found"}), 404

    if user.role != "admin" and user.mover_id != booking.mover_id:
        return jsonify({"error": "Only the assigned mover can update location"}), 403

    booking.driver_latitude = latitude
    booking.driver_longitude = longitude
    booking.driver_location_updated_at = datetime.utcnow()
    db.session.commit()

    return jsonify({
        "message": "Location updated",
        "booking_id": booking.id,
        "latitude": latitude,
        "longitude": longitude,
        "updated_at": booking.driver_location_updated_at.isoformat(),
    }), 200


@bookings_bp.get("/<int:booking_id>/location")
@jwt_required()
def get_driver_location(booking_id):
    """
    Get the latest known driver location for a booking.
    Accessible by the client or the assigned mover.
    """
    user_id = int(get_jwt_identity())
    booking = Booking.query.get_or_404(booking_id)

    if booking is None:
        return jsonify({"error": "Booking not found"}), 404

    from app.users.model import User
    user = User.query.get(user_id)
    if user is None:
        return jsonify({"error": "User not found"}), 404

    if user.role == "client" and booking.client_id != user.id:
        return jsonify({"error": "Not authorized"}), 403

    if user.role == "mover" and user.mover_id != booking.mover_id:
        return jsonify({"error": "Not authorized"}), 403

    return jsonify({
        "booking_id": booking.id,
        "latitude": booking.driver_latitude,
        "longitude": booking.driver_longitude,
        "updated_at": booking.driver_location_updated_at.isoformat() if booking.driver_location_updated_at else None,
        "status": booking.status,
    }), 200
