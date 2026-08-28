from datetime import datetime, timedelta

from flask import Blueprint, jsonify
from flask_jwt_extended import get_jwt_identity, jwt_required

from app.extensions import db
from app.models.booking import Booking
from app.models.mover import Mover
from app.users.model import User


analytics_bp = Blueprint("analytics", __name__, url_prefix="/analytics")


def get_admin_user():
    user_id = get_jwt_identity()
    if not user_id:
        return None

    user = db.session.get(User, int(user_id))
    if user is None or user.role != "admin":
        return None

    return user


@analytics_bp.get("/overview")
def overview():
    """
    Returns KPI stats:
      - total_bookings (all time)
      - bookings_last_30 / bookings_prev_30  (for trend %)
      - revenue_last_30 / revenue_prev_30
      - new_users_last_30 / new_users_prev_30
    """
    now = datetime.utcnow()
    last_30_start = now - timedelta(days=30)
    prev_30_start = now - timedelta(days=60)

    total_bookings = Booking.query.count()

    bookings_last_30 = Booking.query.filter(
        Booking.created_at >= last_30_start
    ).count()

    bookings_prev_30 = Booking.query.filter(
        Booking.created_at >= prev_30_start,
        Booking.created_at < last_30_start
    ).count()

    # Revenue = sum of quote_total for completed bookings
    completed_last_30 = Booking.query.filter(
        Booking.status == "completed",
        Booking.created_at >= last_30_start
    ).all()
    revenue_last_30 = sum(b.quote_total or 0 for b in completed_last_30)

    completed_prev_30 = Booking.query.filter(
        Booking.status == "completed",
        Booking.created_at >= prev_30_start,
        Booking.created_at < last_30_start
    ).all()
    revenue_prev_30 = sum(b.quote_total or 0 for b in completed_prev_30)

    new_users_last_30 = User.query.filter(
        User.created_at >= last_30_start
    ).count()

    new_users_prev_30 = User.query.filter(
        User.created_at >= prev_30_start,
        User.created_at < last_30_start
    ).count()

    def trend(current, previous):
        if previous == 0:
            return None
        return round((current - previous) / previous * 100, 1)

    return jsonify({
        "total_bookings": total_bookings,
        "bookings_last_30": bookings_last_30,
        "bookings_trend_pct": trend(bookings_last_30, bookings_prev_30),
        "revenue_last_30": round(revenue_last_30, 2),
        "revenue_trend_pct": trend(revenue_last_30, revenue_prev_30),
        "new_users_last_30": new_users_last_30,
        "new_users_trend_pct": trend(new_users_last_30, new_users_prev_30),
    })


@analytics_bp.get("/activity")
def activity():
    """Returns recent platform activity feed (last 20 events)."""
    recent_bookings = (
        Booking.query
        .order_by(Booking.updated_at.desc())
        .limit(10)
        .all()
    )

    recent_users = (
        User.query
        .order_by(User.created_at.desc())
        .limit(5)
        .all()
    )

    events = []

    for b in recent_bookings:
        status_labels = {
            "completed": "completed successfully",
            "in_progress": "is in progress",
            "cancelled": "was cancelled",
            "confirmed": "was confirmed",
            "pending": "is pending assignment",
        }
        label = status_labels.get(b.status, "updated")
        events.append({
            "type": "booking",
            "icon": "check-circle" if b.status == "completed" else "truck",
            "message": f"Move #{1000 + b.id} {label}.",
            "timestamp": b.updated_at.isoformat(),
        })

    for u in recent_users:
        events.append({
            "type": "user",
            "icon": "user-plus",
            "message": f"New registration: {u.name}.",
            "timestamp": u.created_at.isoformat(),
        })

    events.sort(key=lambda e: e["timestamp"], reverse=True)
    return jsonify(events[:20])


@analytics_bp.get("/bookings")
@jwt_required()
def admin_bookings():
    """Returns recent bookings for the admin operations table."""
    if get_admin_user() is None:
        return jsonify({"error": "Admin access required"}), 403

    bookings = (
        Booking.query
        .order_by(Booking.updated_at.desc())
        .limit(50)
        .all()
    )

    client_ids = {booking.client_id for booking in bookings}
    mover_ids = {booking.mover_id for booking in bookings}

    clients = {}
    if client_ids:
        clients = {
            user.id: user
            for user in User.query.filter(User.id.in_(client_ids)).all()
        }

    movers = {}
    if mover_ids:
        movers = {
            mover.id: mover
            for mover in Mover.query.filter(Mover.id.in_(mover_ids)).all()
        }

    rows = []
    for booking in bookings:
        row = booking.to_dict()
        client = clients.get(booking.client_id)
        mover = movers.get(booking.mover_id)
        row.update({
            "reference": f"SM-{1000 + booking.id}",
            "client_name": client.name if client else "Unknown client",
            "client_email": client.email if client else None,
            "mover_name": mover.company_name if mover else "Unassigned mover",
        })
        rows.append(row)

    return jsonify(rows), 200
