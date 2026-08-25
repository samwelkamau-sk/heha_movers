from datetime import datetime

from app.extensions import db


class Booking(db.Model):
    __tablename__ = "bookings"

    id = db.Column(db.Integer, primary_key=True)

    client_id = db.Column(db.Integer, nullable=False)
    mover_id = db.Column(db.Integer, nullable=False)

    moving_date = db.Column(db.Date, nullable=False)

    status = db.Column(
        db.String(20),
        nullable=False,
        default="pending"
    )

    # Pickup location
    pickup_address = db.Column(db.String(255), nullable=False)
    pickup_latitude = db.Column(db.Float, nullable=True)
    pickup_longitude = db.Column(db.Float, nullable=True)

    # Destination location
    destination_address = db.Column(db.String(255), nullable=False)
    destination_latitude = db.Column(db.Float, nullable=True)
    destination_longitude = db.Column(db.Float, nullable=True)

    # Quote & logistics
    quote_total = db.Column(db.Float, nullable=True)
    distance_km = db.Column(db.Float, nullable=True)
    estimated_hours = db.Column(db.Float, nullable=True)

    # Inventory JSON snapshot
    inventory_summary = db.Column(db.Text, nullable=True)

    created_at = db.Column(
        db.DateTime,
        nullable=False,
        default=datetime.utcnow
    )

    updated_at = db.Column(
        db.DateTime,
        nullable=False,
        default=datetime.utcnow,
        onupdate=datetime.utcnow
    )

    # Relationships
    inventory_items = db.relationship(
        "InventoryItem",
        backref="booking",
        lazy=True,
        cascade="all, delete-orphan"
    )

    def to_dict(self):
        return {
            "id": self.id,
            "client_id": self.client_id,
            "mover_id": self.mover_id,
            "moving_date": self.moving_date.isoformat(),
            "status": self.status,
            "pickup_address": self.pickup_address,
            "pickup_latitude": self.pickup_latitude,
            "pickup_longitude": self.pickup_longitude,
            "destination_address": self.destination_address,
            "destination_latitude": self.destination_latitude,
            "destination_longitude": self.destination_longitude,
            "quote_total": self.quote_total,
            "distance_km": self.distance_km,
            "estimated_hours": self.estimated_hours,
            "created_at": self.created_at.isoformat(),
            "updated_at": self.updated_at.isoformat(),
        }

    def __repr__(self):
        return f"<Booking {self.id}>"