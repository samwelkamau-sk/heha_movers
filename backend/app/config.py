import os

from dotenv import load_dotenv

load_dotenv()


class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-key")

    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "dev-jwt-secret-key")

    # Default to SQLite so the app runs without a Postgres setup
    SQLALCHEMY_DATABASE_URI = os.getenv(
        "DATABASE_URL",
        "sqlite:///smartmove.db"
    )

    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # OpenRouteService — free tier geocoding & routing (no billing required)
    # Sign up at https://openrouteservice.org/dev/#/signup
    OPENROUTESERVICE_API_KEY = os.getenv("OPENROUTESERVICE_API_KEY", "")

    # Google Maps key (optional — used only if ORS key is absent)
    GOOGLE_MAPS_API_KEY = os.getenv("GOOGLE_MAPS_API_KEY", "")