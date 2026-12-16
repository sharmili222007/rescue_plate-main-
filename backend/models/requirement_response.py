
from datetime import datetime, timezone

from extensions import db


class RequirementResponse(db.Model):

    __tablename__ = "requirement_responses"

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    requirement_id = db.Column(
        db.Integer,
        db.ForeignKey("organisation_requirements.id"),
        nullable=False
    )

    organisation_id = db.Column(
        db.Integer,
        db.ForeignKey("organisations.id"),
        nullable=False
    )

    offered_quantity = db.Column(
        db.Float,
        nullable=False
    )

    message = db.Column(
        db.Text,
        nullable=False
    )

    status = db.Column(
        db.String(30),
        default="pending",
        nullable=False
    )

    created_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc)
    )
