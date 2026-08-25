from datetime import datetime

from app.extensions import bcrypt, db


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)

    name = db.Column(db.String(100), nullable=False)

    email = db.Column(
        db.String(120),
        unique=True,
        nullable=False,
        index=True
    )

    password_hash = db.Column(db.String(255), nullable=False)

    # Roles: client | mover | admin
    role = db.Column(db.String(20), nullable=False, default="client")

    phone = db.Column(db.String(30), nullable=True)
    avatar_url = db.Column(db.String(500), nullable=True)

    # Link to Mover company (only for mover role)
    mover_id = db.Column(
        db.Integer,
        db.ForeignKey("movers.id", ondelete="SET NULL"),
        nullable=True
    )

    created_at = db.Column(
        db.DateTime,
        nullable=False,
        default=datetime.utcnow
    )

    updated_at = db.Column(
        db.DateTime,
        nullable=False,
        default=datetime.utcnow,
        onupdate=datetime.utcnow
    )

    def set_password(self, password):
        """Hash and store the user's password."""
        self.password_hash = (
            bcrypt
            .generate_password_hash(password)
            .decode("utf-8")
        )

    def check_password(self, password):
        """Check a plain-text password against the stored hash."""
        return bcrypt.check_password_hash(
            self.password_hash,
            password
        )

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "role": self.role,
            "phone": self.phone,
            "avatar_url": self.avatar_url,
            "mover_id": self.mover_id,
        }

    def __repr__(self):
        return f"<User {self.email}>"