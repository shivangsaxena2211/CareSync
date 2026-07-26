"""
SQLAlchemy database initialization.

Security note: SQLAlchemy ORM uses parameterized queries for all
insert/update/select operations. Never use raw SQL with string
interpolation — always use db.session / Model.query filters.
"""

from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()


def init_db(app):
    """Create all tables if they do not exist."""
    with app.app_context():
        import models  # noqa: F401 — register models with SQLAlchemy metadata

        db.create_all()
