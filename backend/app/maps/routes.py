from flask import Blueprint, jsonify, request

from app.maps.service import geocode_address, get_route, calculate_distance


maps_bp = Blueprint("maps", __name__, url_prefix="/maps")


@maps_bp.get("/geocode")
def geocode():
    """
    GET /maps/geocode?address=123+Main+St+Austin+TX
    Returns lat/lng for a plain-text address.
    """
    address = request.args.get("address", "").strip()
    if not address:
        return jsonify({"error": "address query parameter is required"}), 400

    try:
        result = geocode_address(address)
        return jsonify(result)
    except RuntimeError as e:
        return jsonify({"error": str(e)}), 502


@maps_bp.get("/route")
def route():
    """
    GET /maps/route?origin=37.77,-122.41&destination=37.33,-121.89
    Returns distance_km, duration_mins, and polyline.
    """
    origin_str = request.args.get("origin", "")
    dest_str = request.args.get("destination", "")

    try:
        origin = tuple(float(x) for x in origin_str.split(","))
        destination = tuple(float(x) for x in dest_str.split(","))
        assert len(origin) == 2 and len(destination) == 2
    except Exception:
        return jsonify({
            "error": "origin and destination must be 'lat,lng' pairs"
        }), 400

    try:
        result = get_route(origin, destination)
        return jsonify(result)
    except RuntimeError as e:
        return jsonify({"error": str(e)}), 502


@maps_bp.get("/movers-nearby")
def movers_nearby():
    """
    GET /maps/movers-nearby?lat=37.77&lng=-122.41&radius_km=80
    Returns movers within the given radius, sorted by distance.
    """
    from app.models.mover import Mover
    import math

    try:
        lat = float(request.args.get("lat"))
        lng = float(request.args.get("lng"))
    except (TypeError, ValueError):
        return jsonify({"error": "lat and lng are required numeric params"}), 400

    radius_km = float(request.args.get("radius_km", 100))

    movers = Mover.query.filter_by(is_active=True).all()

    results = []
    for m in movers:
        if m.latitude is None or m.longitude is None:
            continue
        try:
            dist = calculate_distance(lat, lng, m.latitude, m.longitude)
        except ValueError:
            continue
        if dist <= radius_km:
            d = m.to_dict()
            d["distance_km"] = dist
            results.append(d)

    results.sort(key=lambda x: x["distance_km"])
    return jsonify(results)
