
from datetime import datetime, timezone

from extensions import db


class DonationRequest(db.Model):

    __tablename__ = "donation_requests"

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    donation_id = db.Column(
        db.Integer,
        db.ForeignKey("food_donations.id"),
        nullable=False
    )

    organisation_id = db.Column(
        db.Integer,
        db.ForeignKey("organisations.id"),
        nullable=False
    )

    requested_quantity = db.Column(
        db.Float,
        nullable=False
    )

    message = db.Column(
        db.Text
    )

    status = db.Column(
        db.String(30),
        default="pending",
        nullable=False
    )

    requested_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc)
    )
