
from extensions import db


class Organisation(db.Model):

    __tablename__ = "organisations"

    id = db.Column(db.Integer, primary_key=True)

    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id"),
        unique=True,
        nullable=False
    )

    organisation_name = db.Column(
        db.String(150),
        nullable=False
    )

    organisation_type = db.Column(
        db.String(50),
        nullable=False
    )

    description = db.Column(db.Text)

    phone = db.Column(db.String(20))

    address = db.Column(db.Text)

    city = db.Column(db.String(100))

    latitude = db.Column(db.Float)

    longitude = db.Column(db.Float)

    user = db.relationship(
        "User",
        back_populates="organisation"
    )
