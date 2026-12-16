from flask_jwt_extended import JWTManager
from flask import Flask, jsonify
from flask_cors import CORS

from config import Config
from extensions import db
from models import User, Organisation
from routes.auth import auth_bp
from routes.organisation import organisation_bp
from models import (
    User,
    Organisation,
    FoodDonation,
    DonationRequest,
    OrganisationRequirement,
    RequirementResponse,
     OrganisationMessage
)
from routes.food import food_bp
from routes.request import request_bp
from routes.requirements import requirements_bp
from routes.requirement_response import response_bp
from routes.messages import messages_bp
from routes.dashboard import dashboard_bp
from routes.uploads import uploads_bp
from flask import Flask, jsonify, send_from_directory

def create_app():

    app = Flask(__name__)

    app.config.from_object(Config)
    jwt = JWTManager(app)

    CORS(app)

    db.init_app(app)
    app.register_blueprint(auth_bp, url_prefix="/api")
    app.register_blueprint(messages_bp, url_prefix="/api")
    app.register_blueprint(dashboard_bp, url_prefix="/api")
    app.register_blueprint(uploads_bp, url_prefix="/api")
    app.register_blueprint(
    organisation_bp,
    url_prefix="/api/organisation"
)
    app.register_blueprint(
    food_bp,
    url_prefix="/api/food"
)
    app.register_blueprint(
    request_bp,
    url_prefix="/api"
)
    app.register_blueprint(
    requirements_bp,
    url_prefix="/api"
)
    app.register_blueprint(
    response_bp,
    url_prefix="/api"
)
    
    with app.app_context():
        db.create_all()

    @app.route("/")
    def home():
        return jsonify({
            "message": "Welcome to Rescue Plate Backend!",
            "status": "running"
        })

    @app.route("/health")
    def health():
        return jsonify({
            "status": "healthy",
            "database": "connected"
        })
    @app.route("/uploads/<filename>")
    def serve_uploaded_image(filename):
        return send_from_directory(
        app.config["UPLOAD_FOLDER"],
        filename
    )


    return app


app = create_app()


if __name__ == "__main__":
    app.run(debug=True)

