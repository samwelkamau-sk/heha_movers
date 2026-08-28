import os
import time
import logging
from pathlib import Path
from logging.handlers import RotatingFileHandler

from flask import Flask, request, jsonify, current_app, g, send_from_directory
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address

from .config import get_config, DevelopmentConfig, ProductionConfig
from .extensions import bcrypt, cors, db, jwt, migrate
from .models.booking import Booking
from .models.mover import Mover
from .models.inventory import InventoryItem
from .models.message import Message
from .users.model import User
from .users.routes import auth_bp
from .bookings.routes import bookings_bp
from .movers.routes import movers_bp
from .inventory.routes import inventory_bp
from .maps.routes import maps_bp, places_bp
from .analytics.routes import analytics_bp
from .messages.routes import messages_bp


def create_app(config_class=None):
    app = Flask(__name__)

    if config_class is None:
        config_class = get_config()

    app.config.from_object(config_class)

    if isinstance(config_class, type) and issubclass(config_class, ProductionConfig):
        app.config.from_envvar("SMARTMOVE_CONFIG", silent=True)

    app.url_map.strict_slashes = False

    db.init_app(app)
    migrate.init_app(app, db, directory=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'migrations')))
    bcrypt.init_app(app)
    jwt.init_app(app)

    origins = app.config.get("CORS_ORIGINS", ["*"])
    cors.init_app(
        app,
        resources={r"/*": {"origins": origins}},
        supports_credentials=True,
        max_age=86400,
    )

    if app.config.get("RATE_LIMIT_DEFAULT"):
        limiter = Limiter(
            key_func=get_remote_address,
            default_limits=[app.config.get("RATE_LIMIT_DEFAULT", "1000 per day")],
            storage_uri=app.config.get("RATE_LIMIT_STORAGE", "memory://"),
        )
        limiter.init_app(app)
        app.extensions["limiter"] = limiter

    app.register_blueprint(auth_bp)
    app.register_blueprint(bookings_bp)
    app.register_blueprint(movers_bp)
    app.register_blueprint(inventory_bp)
    app.register_blueprint(maps_bp)
    app.register_blueprint(places_bp)
    app.register_blueprint(analytics_bp)
    app.register_blueprint(messages_bp)

    frontend_dist = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"
    if frontend_dist.exists():
        def _serve_frontend_root():
            return send_from_directory(str(frontend_dist), "index.html")

        def _serve_frontend_path(path):
            return send_from_directory(str(frontend_dist), path)

        app.add_url_rule("/", "serve_frontend_root", _serve_frontend_root, methods=["GET"])
        app.add_url_rule("/<path:path>", "serve_frontend_path", _serve_frontend_path, methods=["GET"])

    @app.get("/health")
    def health_check():
        return {
            "success": True,
            "message": "SmartMove API is running",
            "environment": "production" if isinstance(config_class, type) and issubclass(config_class, ProductionConfig) else "development",
        }

    @app.before_request
    def before_request():
        g.start_time = time.time()
        if request.method == "OPTIONS":
            return

    @app.after_request
    def after_request(response):
        response = add_security_headers(response)
        response = add_cache_headers(response)
        log_request(response)
        return response

    register_error_handlers(app)
    configure_logging(app)

    frontend_dist = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"
    if frontend_dist.exists():
        @app.get("/", defaults={"path": ""})
        @app.get("/<path:path>")
        def serve_frontend(path):
            if path and (frontend_dist / path).exists():
                return send_from_directory(str(frontend_dist), path)
            return send_from_directory(str(frontend_dist), "index.html")

    return app


def add_security_headers(response):
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"

    if current_app.config.get("PREFERRED_URL_SCHEME") == "https":
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"

    return response


def add_cache_headers(response):
    path = request.path if request else ""
    if path.startswith("/static/") or path.endswith((".js", ".css", ".png", ".jpg", ".jpeg", ".gif", ".ico", ".svg", ".woff2")):
        response.headers["Cache-Control"] = "public, max-age=31536000, immutable"
    elif path in ("/", "/health"):
        response.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
    else:
        response.headers["Cache-Control"] = "private, no-cache, no-store, must-revalidate"
    return response


def log_request(response):
    if not current_app.config.get("LOG_LEVEL"):
        return response

    logger = current_app.logger
    if logger.level > logging.INFO:
        return response

    try:
        duration = (time.time() - g.get("start_time", time.time())) * 1000
        status = response.status_code
        method = request.method
        path = request.path
        remote = request.remote_addr or "-"

        if status >= 500:
            logger.error(f"{method} {path} {status} {duration:.0f}ms {remote}")
        elif status >= 400:
            logger.warning(f"{method} {path} {status} {duration:.0f}ms {remote}")
        else:
            logger.info(f"{method} {path} {status} {duration:.0f}ms {remote}")
    except Exception:
        pass

    return response


def register_error_handlers(app):
    @app.errorhandler(400)
    def bad_request(error):
        return jsonify({"error": "Bad request", "message": str(error)}), 400

    @app.errorhandler(401)
    def unauthorized(error):
        return jsonify({"error": "Unauthorized", "message": "Authentication required"}), 401

    @app.errorhandler(403)
    def forbidden(error):
        return jsonify({"error": "Forbidden", "message": "Insufficient permissions"}), 403

    @app.errorhandler(404)
    def not_found(error):
        return jsonify({"error": "Not found", "message": "The requested resource was not found"}), 404

    @app.errorhandler(405)
    def method_not_allowed(error):
        return jsonify({"error": "Method not allowed", "message": str(error)}), 405

    @app.errorhandler(413)
    def payload_too_large(error):
        return jsonify({"error": "Payload too large", "message": "Request body exceeds size limit"}), 413

    @app.errorhandler(429)
    def rate_limit_exceeded(error):
        return jsonify({"error": "Rate limit exceeded", "message": "Too many requests. Please try again later."}), 429

    @app.errorhandler(500)
    def internal_error(error):
        current_app.logger.error(f"Internal server error: {error}", exc_info=True)
        return jsonify({"error": "Internal server error", "message": "An unexpected error occurred"}), 500

    @app.errorhandler(Exception)
    def unhandled_exception(error):
        current_app.logger.error(f"Unhandled exception: {error}", exc_info=True)
        return jsonify({"error": "Internal server error", "message": "An unexpected error occurred"}), 500


def configure_logging(app):
    if app.logger.handlers:
        return

    log_level = getattr(logging, app.config.get("LOG_LEVEL", "INFO").upper(), logging.INFO)
    app.logger.setLevel(log_level)

    formatter = logging.Formatter(
        "%(asctime)s %(levelname)s in %(module)s: %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
    )

    if app.config.get("ENV") == "production" or isinstance(app.config, ProductionConfig):
        log_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "logs")
        os.makedirs(log_dir, exist_ok=True)
        file_handler = RotatingFileHandler(
            os.path.join(log_dir, "smartmove.log"),
            maxBytes=10 * 1024 * 1024,
            backupCount=10,
        )
        file_handler.setLevel(log_level)
        file_handler.setFormatter(formatter)
        app.logger.addHandler(file_handler)

    if app.config.get("FLASK_DEBUG") or app.config.get("DEBUG"):
        stream_handler = logging.StreamHandler()
        stream_handler.setLevel(log_level)
        stream_handler.setFormatter(formatter)
        app.logger.addHandler(stream_handler)

    app.logger.info(f"SmartMove starting in {app.config.get('ENV', 'development')} mode")
