import os
from dotenv import load_dotenv
from flask import Flask
from flask_cors import CORS

from config import get_config
from database.db import db, init_db
from database.seed import seed_all
from middleware.error_handlers import register_error_handlers
from routes import register_blueprints


def create_app(config_object=None):
    """Application factory."""
    load_dotenv()
    app = Flask(__name__)

    if config_object is None:
        config_object = get_config()
    app.config.from_object(config_object)
    print("=" * 50)
    print("DATABASE URI :", app.config["SQLALCHEMY_DATABASE_URI"])
    print("DATABASE DIR :", app.config["DATABASE_DIR"])
    print("=" * 50)

    os.makedirs(app.config["DATABASE_DIR"], exist_ok=True)

    CORS(
        app,
        resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}},
        supports_credentials=True,
    )

    db.init_app(app)
    init_db(app)

    with app.app_context():
        if app.config.get("SEED_DATA", True):
            seed_all()

    register_error_handlers(app)
    register_blueprints(app)

    @app.route("/health")
    def health():
        return {"status": "ok", "service": "CareSync API", "version": "1.0.0"}, 200

    @app.after_request
    def set_security_headers(response):
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        return response

    return app


if __name__ == "__main__":
    application = create_app()
    application.run(
        host=os.environ.get("FLASK_HOST", "0.0.0.0"),
        port=int(os.environ.get("FLASK_PORT", 5000)),
        debug=application.config.get("DEBUG", False),
    )
