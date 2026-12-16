
from datetime import datetime, timezone
from extensions import db


class User(db.Model):

    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)

    name = db.Column(db.String(100), nullable=False)

    email = db.Column(
        db.String(150),
        unique=True,
        nullable=False
    )

    password_hash = db.Column(
        db.String(255),
        nullable=False
    )

    account_type = db.Column(
        db.String(30),
        nullable=False,
        default="organisation"
    )

    created_at = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )

    organisation = db.relationship(
        "Organisation",
        back_populates="user",
        uselist=False,
        cascade="all, delete-orphan"
    )
