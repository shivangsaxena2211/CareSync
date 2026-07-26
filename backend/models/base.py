import uuid
from datetime import datetime, timezone

from database.db import db


def generate_uuid() -> str:
    return str(uuid.uuid4())


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class TimestampMixin:
    created_at = db.Column(
        db.DateTime,
        default=utcnow,
        nullable=False,
    )


class BaseModel(db.Model):
    __abstract__ = True

    id = db.Column(db.String(36), primary_key=True, default=generate_uuid)

    def to_dict(self) -> dict:
        raise NotImplementedError

    def update_from_dict(self, data: dict, exclude: set | None = None) -> None:
        exclude = exclude or set()
        for key, value in data.items():
            if key not in exclude and hasattr(self, key):
                setattr(self, key, value)
