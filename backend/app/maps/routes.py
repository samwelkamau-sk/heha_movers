import os

import requests as http_requests
from flask import Blueprint, jsonify, request

from app.maps.service import geocode_address, get_route, calculate_distance


maps_bp = Blueprint("maps", __name__, url_prefix="/maps")

places_bp = Blueprint("places", __name__, url_prefix="/api/places")

SERPER_PLACES_URL = "https://google.serper.dev/places"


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


@places_bp.post("/search")
def search_places():
    """
    Location enrichment via Serper.dev Places API.
    Body: {"query": "moving company near Austin TX"} or {"q": "..."}
    Returns a normalized list of places with name, address, lat/lng.
    """
    data = request.get_json(silent=True) or {}
    query = (data.get("query") or data.get("q") or "").strip()
    if not query:
        return jsonify({"error": "query is required"}), 400

    api_key = os.getenv("SERPER_API_KEY", "")
    if not api_key:
        return jsonify({"error": "SERPER_API_KEY is not configured on the server"}), 500

    try:
        resp = http_requests.post(
            SERPER_PLACES_URL,
            headers={
                "X-API-KEY": api_key,
                "Content-Type": "application/json",
            },
            json={"q": query},
            timeout=15,
        )
        resp.raise_for_status()
        payload = resp.json()
    except http_requests.RequestException as e:
        return jsonify({"error": f"Serper request failed: {e}"}), 502

    places = payload.get("places", [])
    results = [
        {
            "name": p.get("title"),
            "address": p.get("address"),
            "latitude": p.get("latitude"),
            "longitude": p.get("longitude"),
            "rating": p.get("rating"),
            "website": p.get("website"),
            "cid": p.get("cid"),
        }
        for p in places
    ]
    return jsonify({"query": query, "count": len(results), "places": results})
