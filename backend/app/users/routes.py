from flask import Blueprint, jsonify, request
from flask_jwt_extended import (
    create_access_token,
    get_jwt_identity,
    jwt_required,
)

from app.extensions import db
from app.users.model import User


auth_bp = Blueprint("auth", __name__, url_prefix="/auth")

VALID_ROLES = {"client", "mover", "admin"}


@auth_bp.post("/register")
def register():
    data = request.get_json()

    if not data:
        return jsonify({"error": "Request body is required"}), 400

    required_fields = ["name", "email", "password"]
    missing_fields = [f for f in required_fields if not data.get(f)]

    if missing_fields:
        return jsonify({
            "error": "Missing required fields",
            "fields": missing_fields
        }), 400

    name = data["name"].strip()
    email = data["email"].strip().lower()
    password = data["password"]
    role = data.get("role", "client")

    if role not in VALID_ROLES:
        return jsonify({
            "error": f"Invalid role. Must be one of: {', '.join(VALID_ROLES)}"
        }), 400

    if len(password) < 8:
        return jsonify({
            "error": "Password must be at least 8 characters long"
        }), 400

    if User.query.filter_by(email=email).first():
        return jsonify({
            "error": "A user with this email already exists"
        }), 409

    user = User(
        name=name,
        email=email,
        role=role,
        phone=data.get("phone"),
    )
    user.set_password(password)

    db.session.add(user)
    db.session.commit()

    access_token = create_access_token(identity=str(user.id))

    return jsonify({
        "message": "User registered successfully",
        "access_token": access_token,
        "user": user.to_dict()
    }), 201


@auth_bp.post("/login")
def login():
    data = request.get_json()

    if not data:
        return jsonify({"error": "Request body is required"}), 400

    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    user = User.query.filter_by(email=email).first()

    if user is None or not user.check_password(password):
        return jsonify({"error": "Invalid email or password"}), 401

    access_token = create_access_token(identity=str(user.id))

    return jsonify({
        "message": "Login successful",
        "access_token": access_token,
        "user": user.to_dict()
    }), 200


@auth_bp.get("/me")
@jwt_required()
def get_current_user():
    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id))

    if user is None:
        return jsonify({"error": "User not found"}), 404

    return jsonify({"user": user.to_dict()}), 200


@auth_bp.patch("/me")
@jwt_required()
def update_current_user():
    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id))

    if user is None:
        return jsonify({"error": "User not found"}), 404

    data = request.get_json()
    if not data:
        return jsonify({"error": "Request body is required"}), 400

    updatable = ["name", "email", "phone", "avatar_url"]
    for field in updatable:
        if field in data:
            setattr(user, field, data[field])

    try:
        db.session.commit()
    except Exception:
        db.session.rollback()
        return jsonify({"error": "Could not update profile. Email may already be in use."}), 400

    return jsonify({"user": user.to_dict()}), 200


@auth_bp.post("/reset-password")
def reset_password():
    """
    Initiates a password reset flow.
    In production, send an email with a signed token.
    For now, return a mock reset token so the UI can demo the full flow.
    """
    data = request.get_json()
    email = (data or {}).get("email", "").strip().lower()

    if not email:
        return jsonify({"error": "Email is required"}), 400

    user = User.query.filter_by(email=email).first()

    # Always return success to prevent email enumeration
    return jsonify({
        "message": "If an account exists for this email, a reset link has been sent.",
        "demo_token": "demo-reset-token-abc123" if user else None
    }), 200