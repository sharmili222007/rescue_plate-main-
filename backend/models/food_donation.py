
from datetime import datetime, timezone

from extensions import db


class FoodDonation(db.Model):

    __tablename__ = "food_donations"

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    organisation_id = db.Column(
        db.Integer,
        db.ForeignKey("organisations.id"),
        nullable=False
    )

    food_name = db.Column(
        db.String(150),
        nullable=False
    )

    food_category = db.Column(
        db.String(50),
        nullable=False
    )

    quantity = db.Column(
        db.Float,
        nullable=False
    )

    preparation_time = db.Column(
        db.DateTime,
        nullable=False
    )

    expiry_time = db.Column(
        db.DateTime,
        nullable=False
    )

    description = db.Column(
        db.Text
    )

    pickup_location = db.Column(
        db.String(255),
        nullable=False
    )

    latitude = db.Column(
        db.Float
    )

    longitude = db.Column(
        db.Float
    )

    status = db.Column(
        db.String(30),
        default="available",
        nullable=False
    )

    created_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc)
    )
    image_url = db.Column(
        db.String(500),
        nullable=True
    )