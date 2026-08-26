from app.extensions import db


class InventoryItem(db.Model):
    __tablename__ = "inventory_items"

    id = db.Column(db.Integer, primary_key=True)

    booking_id = db.Column(
        db.Integer,
        db.ForeignKey("bookings.id", ondelete="CASCADE"),
        nullable=False
    )

    room = db.Column(db.String(100), nullable=False)      # e.g. "Living Room"
    item_name = db.Column(db.String(200), nullable=False)
    quantity = db.Column(db.Integer, nullable=False, default=1)
    is_packed = db.Column(db.Boolean, nullable=False, default=False)

    def to_dict(self):
        return {
            "id": self.id,
            "booking_id": self.booking_id,
            "room": self.room,
            "item_name": self.item_name,
            "quantity": self.quantity,
            "is_packed": self.is_packed,
        }

    def __repr__(self):
        return f"<InventoryItem {self.item_name} ({self.room})>"
