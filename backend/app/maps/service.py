import math
import os

import requests as http_requests


ORS_BASE = "https://api.openrouteservice.org"


def _ors_key():
    return os.getenv("OPENROUTESERVICE_API_KEY", "")


# ---------------------------------------------------------------------------
# Haversine distance (kept for offline / fallback use)
# ---------------------------------------------------------------------------

def calculate_distance(
    pickup_latitude,
    pickup_longitude,
    destination_latitude,
    destination_longitude,
):
    """
    Calculate the straight-line distance between two coordinates
    using the Haversine formula.

    Returns:
        float: Distance in kilometers.

    Raises:
        ValueError: If any coordinate is missing or invalid.
    """

    coordinates = [
        pickup_latitude,
        pickup_longitude,
        destination_latitude,
        destination_longitude,
    ]

    if any(value is None for value in coordinates):
        raise ValueError("All coordinates are required")

    try:
        pickup_latitude = float(pickup_latitude)
        pickup_longitude = float(pickup_longitude)
        destination_latitude = float(destination_latitude)
        destination_longitude = float(destination_longitude)
    except (TypeError, ValueError):
        raise ValueError("Coordinates must be valid numbers")

    if not -90 <= pickup_latitude <= 90:
        raise ValueError("Pickup latitude must be between -90 and 90")

    if not -90 <= destination_latitude <= 90:
        raise ValueError("Destination latitude must be between -90 and 90")

    if not -180 <= pickup_longitude <= 180:
        raise ValueError("Pickup longitude must be between -180 and 180")

    if not -180 <= destination_longitude <= 180:
        raise ValueError(
            "Destination longitude must be between -180 and 180"
        )

    earth_radius_km = 6371.0

    pickup_lat = math.radians(pickup_latitude)
    destination_lat = math.radians(destination_latitude)

    delta_lat = math.radians(destination_latitude - pickup_latitude)
    delta_longitude = math.radians(destination_longitude - pickup_longitude)

    a = (
        math.sin(delta_lat / 2) ** 2
        + math.cos(pickup_lat)
        * math.cos(destination_lat)
        * math.sin(delta_longitude / 2) ** 2
    )

    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))

    return round(earth_radius_km * c, 2)


# ---------------------------------------------------------------------------
# Geocoding via OpenRouteService
# ---------------------------------------------------------------------------

def geocode_address(address: str) -> dict:
    """
    Geocode a plain-text address using OpenRouteService Pelias geocoding.

    Returns:
        dict: {"lat": float, "lng": float, "label": str}

    Raises:
        RuntimeError: If the request fails or no results found.
    """
    key = _ors_key()
    if not key:
        raise RuntimeError(
            "OPENROUTESERVICE_API_KEY is not set. "
            "Add it to your .env file."
        )

    resp = http_requests.get(
        f"{ORS_BASE}/geocode/search",
        params={"api_key": key, "text": address, "size": 1},
        timeout=5,
    )

    if not resp.ok:
        raise RuntimeError(f"Geocoding failed: {resp.status_code} {resp.text}")

    features = resp.json().get("features", [])
    if not features:
        raise RuntimeError(f"No results found for address: {address}")

    coords = features[0]["geometry"]["coordinates"]  # [lng, lat]
    label = features[0]["properties"].get("label", address)

    return {"lat": coords[1], "lng": coords[0], "label": label}


# ---------------------------------------------------------------------------
# Routing via OpenRouteService
# ---------------------------------------------------------------------------

def get_route(origin: tuple, destination: tuple) -> dict:
    """
    Get driving route between two (lat, lng) tuples.

    Returns:
        dict: {
            "distance_km": float,
            "duration_mins": float,
            "polyline": [[lat, lng], ...]
        }

    Raises:
        RuntimeError: If the request fails.
    """
    key = _ors_key()
    if not key:
        # Fallback: straight-line distance only, no polyline
        dist = calculate_distance(
            origin[0], origin[1], destination[0], destination[1]
        )
        return {
            "distance_km": dist,
            "duration_mins": round(dist / 60 * 60, 1),  # rough 60 km/h
            "polyline": [list(origin), list(destination)],
        }

    # ORS expects [lng, lat]
    resp = http_requests.post(
        f"{ORS_BASE}/v2/directions/driving-car/geojson",
        headers={"Authorization": key, "Content-Type": "application/json"},
        json={
            "coordinates": [
                [origin[1], origin[0]],
                [destination[1], destination[0]],
            ]
        },
        timeout=10,
    )

    if not resp.ok:
        raise RuntimeError(f"Routing failed: {resp.status_code} {resp.text}")

    feature = resp.json()["features"][0]
    props = feature["properties"]["summary"]
    coords = feature["geometry"]["coordinates"]  # [[lng, lat], ...]

    return {
        "distance_km": round(props["distance"] / 1000, 2),
        "duration_mins": round(props["duration"] / 60, 1),
        "polyline": [[c[1], c[0]] for c in coords],  # convert to [lat, lng]
    }