from app.extensions import db


class Mover(db.Model):
    __tablename__ = "movers"

    id = db.Column(db.Integer, primary_key=True)

    company_name = db.Column(db.String(150), nullable=False)
    license_number = db.Column(db.String(50), unique=True, nullable=False)
    contact_email = db.Column(db.String(120), nullable=False)
    support_phone = db.Column(db.String(30), nullable=True)

    # Fleet types as comma-separated string e.g. "Sprinter Van,18ft Box Truck"
    fleet_types = db.Column(db.Text, nullable=True)

    # Coverage zones JSON: [{"name": "Greater NYC", "radius_km": 80}]
    coverage_zones = db.Column(db.Text, nullable=True)

    # Pricing
    base_hourly_rate = db.Column(db.Float, nullable=False, default=150.0)
    distance_surcharge = db.Column(db.Float, nullable=False, default=2.50)
    volume_multiplier = db.Column(db.Float, nullable=False, default=1.2)

    # Rating
    rating = db.Column(db.Float, nullable=False, default=4.5)
    total_reviews = db.Column(db.Integer, nullable=False, default=0)
    total_moves = db.Column(db.Integer, nullable=False, default=0)

    # Location (company HQ)
    city = db.Column(db.String(100), nullable=True)
    state = db.Column(db.String(50), nullable=True)
    latitude = db.Column(db.Float, nullable=True)
    longitude = db.Column(db.Float, nullable=True)

    currency = db.Column(db.String(10), nullable=False, default="USD")
    is_active = db.Column(db.Boolean, nullable=False, default=True)

    def to_dict(self):
        return {
            "id": self.id,
            "company_name": self.company_name,
            "license_number": self.license_number,
            "contact_email": self.contact_email,
            "support_phone": self.support_phone,
            "fleet_types": self.fleet_types.split(",") if self.fleet_types else [],
            "coverage_zones": self.coverage_zones,
            "base_hourly_rate": self.base_hourly_rate,
            "distance_surcharge": self.distance_surcharge,
            "volume_multiplier": self.volume_multiplier,
            "rating": self.rating,
            "total_reviews": self.total_reviews,
            "total_moves": self.total_moves,
            "city": self.city,
            "state": self.state,
            "latitude": self.latitude,
            "longitude": self.longitude,
            "currency": self.currency,
            "is_active": self.is_active,
        }


    def __repr__(self):
        return f"<Mover {self.company_name}>"
