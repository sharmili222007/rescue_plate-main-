
from datetime import datetime, timezone

from extensions import db


class OrganisationRequirement(db.Model):

    __tablename__ = "organisation_requirements"

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    organisation_id = db.Column(
        db.Integer,
        db.ForeignKey("organisations.id"),
        nullable=False
    )

    title = db.Column(
        db.String(150),
        nullable=False
    )

    requirement_category = db.Column(
        db.String(50),
        nullable=False
    )

    description = db.Column(
        db.Text,
        nullable=False
    )

    quantity = db.Column(
        db.Float,
        nullable=False
    )

    unit = db.Column(
        db.String(30),
        nullable=False
    )

    location = db.Column(
        db.String(255),
        nullable=False
    )

    status = db.Column(
        db.String(30),
        default="open",
        nullable=False
    )

    created_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc)
    )
