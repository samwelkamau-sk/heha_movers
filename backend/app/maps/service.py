import math
import os

import requests as http_requests


NOMINATIM_BASE = "https://nominatim.openstreetmap.org"
USER_AGENT = "SmartMove/1.0 (contact@smartmove.app)"


def _nominatim_headers():
    return {
        "User-Agent": USER_AGENT,
        "Accept": "application/json",
    }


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
# Geocoding via Nominatim (OpenStreetMap)
# ---------------------------------------------------------------------------

def geocode_address(address: str) -> dict:
    """
    Geocode a plain-text address using Nominatim (OpenStreetMap).

    Returns:
        dict: {"lat": float, "lng": float, "label": str}

    Raises:
        RuntimeError: If the request fails or no results found.
    """
    if not address or not address.strip():
        raise RuntimeError("Address is required")

    resp = http_requests.get(
        f"{NOMINATIM_BASE}/search",
        params={"q": address.strip(), "format": "json", "limit": 1},
        headers=_nominatim_headers(),
        timeout=10,
    )

    if not resp.ok:
        raise RuntimeError(f"Geocoding failed: {resp.status_code} {resp.text}")

    data = resp.json()
    if not data:
        raise RuntimeError(f"No results found for address: {address}")

    result = data[0]
    return {
        "lat": float(result["lat"]),
        "lng": float(result["lon"]),
        "label": result.get("display_name", address),
    }


# ---------------------------------------------------------------------------
# Routing via OSRM (open-source routing engine)
# ---------------------------------------------------------------------------

def get_route(origin: tuple, destination: tuple) -> dict:
    """
    Get driving route between two (lat, lng) tuples using OSRM.

    Returns:
        dict: {
            "distance_km": float,
            "duration_mins": float,
            "polyline": [[lat, lng], ...]
        }

    Raises:
        RuntimeError: If the request fails.
    """
    try:
        origin_lat = float(origin[0])
        origin_lng = float(origin[1])
        dest_lat = float(destination[0])
        dest_lng = float(destination[1])
    except (TypeError, ValueError):
        raise ValueError("Coordinates must be valid numbers")

    osrm_url = (
        f"https://router.project-osrm.org/route/v1/driving/"
        f"{origin_lng},{origin_lat};{dest_lng},{dest_lat}"
        f"?overview=full&geometries=geojson"
    )

    resp = http_requests.get(osrm_url, headers=_nominatim_headers(), timeout=10)

    if not resp.ok:
        raise RuntimeError(f"Routing failed: {resp.status_code} {resp.text}")

    payload = resp.json()
    if payload.get("code") != "Ok" or not payload.get("routes"):
        raise RuntimeError("No route found")

    route = payload["routes"][0]
    coords = route["geometry"]["coordinates"]  # [[lng, lat], ...]

    return {
        "distance_km": round(route["distance"] / 1000, 2),
        "duration_mins": round(route["duration"] / 60, 1),
        "polyline": [[c[1], c[0]] for c in coords],
    }