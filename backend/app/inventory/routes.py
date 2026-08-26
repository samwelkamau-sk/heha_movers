from flask import Blueprint, jsonify, request

from app.extensions import db
from app.models.inventory import InventoryItem
from app.models.booking import Booking


inventory_bp = Blueprint("inventory", __name__)


@inventory_bp.get("/bookings/<int:booking_id>/inventory")
def get_inventory(booking_id):
    booking = db.session.get(Booking, booking_id)
    if booking is None:
        return jsonify({"error": "Booking not found"}), 404

    items = InventoryItem.query.filter_by(booking_id=booking_id).all()

    # Group by room
    rooms = {}
    for item in items:
        rooms.setdefault(item.room, []).append(item.to_dict())

    return jsonify({
        "booking_id": booking_id,
        "rooms": rooms,
        "items": [i.to_dict() for i in items]
    })


@inventory_bp.post("/bookings/<int:booking_id>/inventory")
def add_inventory_item(booking_id):
    booking = db.session.get(Booking, booking_id)
    if booking is None:
        return jsonify({"error": "Booking not found"}), 404

    data = request.get_json()
    if not data:
        return jsonify({"error": "Request body is required"}), 400

    required = ["room", "item_name"]
    missing = [f for f in required if not data.get(f)]
    if missing:
        return jsonify({"error": "Missing fields", "fields": missing}), 400

    item = InventoryItem(
        booking_id=booking_id,
        room=data["room"].strip(),
        item_name=data["item_name"].strip(),
        quantity=data.get("quantity", 1),
        is_packed=data.get("is_packed", False),
    )
    db.session.add(item)
    db.session.commit()

    return jsonify(item.to_dict()), 201


@inventory_bp.patch("/inventory/<int:item_id>")
def update_inventory_item(item_id):
    item = db.session.get(InventoryItem, item_id)
    if item is None:
        return jsonify({"error": "Item not found"}), 404

    data = request.get_json() or {}

    if "item_name" in data:
        item.item_name = data["item_name"].strip()
    if "quantity" in data:
        item.quantity = int(data["quantity"])
    if "is_packed" in data:
        item.is_packed = bool(data["is_packed"])
    if "room" in data:
        item.room = data["room"].strip()

    db.session.commit()
    return jsonify(item.to_dict())


@inventory_bp.delete("/inventory/<int:item_id>")
def delete_inventory_item(item_id):
    item = db.session.get(InventoryItem, item_id)
    if item is None:
        return jsonify({"error": "Item not found"}), 404

    db.session.delete(item)
    db.session.commit()
    return jsonify({"message": "Item deleted"})
