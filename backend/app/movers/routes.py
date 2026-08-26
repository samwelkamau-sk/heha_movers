import math

from flask import Blueprint, jsonify, request

from app.extensions import db
from app.models.mover import Mover


movers_bp = Blueprint("movers", __name__, url_prefix="/movers")


@movers_bp.get("/")
def list_movers():
    """
    List all active movers.
    Optional query params: lat, lng, radius_km — for proximity filtering.
    """
    lat = request.args.get("lat", type=float)
    lng = request.args.get("lng", type=float)
    radius_km = request.args.get("radius_km", default=100.0, type=float)

    movers = Mover.query.filter_by(is_active=True).all()

    if lat is not None and lng is not None:
        def distance(m):
            if m.latitude is None or m.longitude is None:
                return float("inf")
            R = 6371.0
            dlat = math.radians(m.latitude - lat)
            dlng = math.radians(m.longitude - lng)
            a = (math.sin(dlat / 2) ** 2
                 + math.cos(math.radians(lat))
                 * math.cos(math.radians(m.latitude))
                 * math.sin(dlng / 2) ** 2)
            c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
            return R * c

        movers = [m for m in movers if distance(m) <= radius_km]
        movers.sort(key=distance)

    return jsonify([m.to_dict() for m in movers])


@movers_bp.get("/<int:mover_id>")
def get_mover(mover_id):
    mover = db.session.get(Mover, mover_id)
    if mover is None:
        return jsonify({"error": "Mover not found"}), 404
    return jsonify(mover.to_dict())


@movers_bp.put("/<int:mover_id>")
def update_mover(mover_id):
    mover = db.session.get(Mover, mover_id)
    if mover is None:
        return jsonify({"error": "Mover not found"}), 404

    data = request.get_json()
    if not data:
        return jsonify({"error": "Request body is required"}), 400

    updatable = [
        "contact_email", "support_phone", "fleet_types",
        "coverage_zones", "base_hourly_rate", "distance_surcharge",
        "volume_multiplier", "city", "state", "latitude", "longitude",
        "is_active"
    ]
    for field in updatable:
        if field in data:
            # fleet_types comes in as list from frontend, store as CSV
            if field == "fleet_types" and isinstance(data[field], list):
                setattr(mover, field, ",".join(data[field]))
            else:
                setattr(mover, field, data[field])

    db.session.commit()
    return jsonify(mover.to_dict())


@movers_bp.post("/")
def create_mover():
    """Register a new mover company profile."""
    data = request.get_json()
    if not data:
        return jsonify({"error": "Request body is required"}), 400

    required = ["company_name", "license_number", "contact_email"]
    missing = [f for f in required if not data.get(f)]
    if missing:
        return jsonify({"error": f"Missing required fields: {', '.join(missing)}"}), 400

    existing = Mover.query.filter_by(license_number=data["license_number"]).first()
    if existing:
        return jsonify({"error": "A mover company with this license number already exists"}), 409

    fleet_types = data.get("fleet_types")
    if isinstance(fleet_types, list):
        fleet_types = ",".join(fleet_types)

    mover = Mover(
        company_name=data["company_name"],
        license_number=data["license_number"],
        contact_email=data["contact_email"],
        support_phone=data.get("support_phone"),
        fleet_types=fleet_types,
        coverage_zones=data.get("coverage_zones"),
        base_hourly_rate=data.get("base_hourly_rate", 150.0),
        distance_surcharge=data.get("distance_surcharge", 2.50),
        volume_multiplier=data.get("volume_multiplier", 1.2),
        city=data.get("city"),
        state=data.get("state"),
        latitude=data.get("latitude"),
        longitude=data.get("longitude"),
        currency=data.get("currency", "USD"),
    )
    db.session.add(mover)
    db.session.commit()
    return jsonify(mover.to_dict()), 201


@movers_bp.post("/quote")
def calculate_quote():
    """
    Calculate an estimated quote based on distance, home size / volume, and mover pricing.
    Expected JSON body:
    {
      "mover_id": 1, (optional - if specified uses mover rates, otherwise average)
      "distance_km": 25.0,
      "bedrooms": 2, (or volume_m3)
      "has_elevator": true,
      "packing_service": false
    }
    """
    data = request.get_json() or {}
    mover_id = data.get("mover_id")
    distance_km = float(data.get("distance_km", 15.0))
    bedrooms = int(data.get("bedrooms", 2))
    has_elevator = bool(data.get("has_elevator", True))
    packing_service = bool(data.get("packing_service", False))

    mover = db.session.get(Mover, mover_id) if mover_id else None

    base_rate = mover.base_hourly_rate if mover else 150.0
    dist_surcharge = mover.distance_surcharge if mover else 2.50
    vol_mult = mover.volume_multiplier if mover else 1.2
    currency = mover.currency if mover else "USD"

    # Base hours estimated by bedroom size
    estimated_hours = max(2.0, bedrooms * 1.5)
    if not has_elevator:
        estimated_hours += 1.0  # Stairs penalty
    if packing_service:
        estimated_hours += 2.0  # Full packing service

    labor_cost = base_rate * estimated_hours * vol_mult
    distance_cost = distance_km * dist_surcharge
    total_quote = round(labor_cost + distance_cost, 2)

    return jsonify({
        "mover_id": mover.id if mover else None,
        "company_name": mover.company_name if mover else "Estimated Average",
        "distance_km": distance_km,
        "estimated_hours": round(estimated_hours, 1),
        "labor_cost": round(labor_cost, 2),
        "distance_cost": round(distance_cost, 2),
        "total_quote": total_quote,
        "currency": currency,
        "currency_symbol": "KES " if currency == "KES" else "$",
    })


@movers_bp.get("/<int:mover_id>/jobs")
def get_mover_jobs(mover_id):
    """Return bookings assigned to this mover (job board view)."""
    from app.models.booking import Booking

    bookings = (
        Booking.query
        .filter_by(mover_id=mover_id)
        .order_by(Booking.moving_date.asc())
        .all()
    )
    return jsonify([b.to_dict() for b in bookings])

