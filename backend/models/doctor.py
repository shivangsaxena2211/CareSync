import json

from database.db import db
from models.base import BaseModel, TimestampMixin


class Doctor(BaseModel, TimestampMixin):
    __tablename__ = "doctors"

    doctor_id = db.Column(db.String(50), unique=True, nullable=False, index=True)
    name = db.Column(db.String(150), nullable=False)
    department = db.Column(db.String(120), nullable=False, index=True)
    specialization = db.Column(db.String(120), nullable=False)
    qualification = db.Column(db.String(200), nullable=True)
    experience = db.Column(db.Integer, nullable=True)
    available_days = db.Column(db.Text, nullable=False, default="[]")
    available_time = db.Column(db.Text, nullable=False, default="{}")
    status = db.Column(db.String(20), nullable=False, default="active", index=True)

    appointments = db.relationship(
        "Appointment",
        back_populates="doctor",
        lazy="dynamic",
    )

    def set_available_days(self, days: list) -> None:
        self.available_days = json.dumps(days)

    def get_available_days(self) -> list:
        try:
            return json.loads(self.available_days or "[]")
        except json.JSONDecodeError:
            return []

    def set_available_time(self, time_range: dict) -> None:
        self.available_time = json.dumps(time_range)

    def get_available_time(self) -> dict:
        try:
            return json.loads(self.available_time or "{}")
        except json.JSONDecodeError:
            return {}

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "doctor_id": self.doctor_id,
            "name": self.name,
            "department": self.department,
            "specialization": self.specialization,
            "qualification": self.qualification,
            "experience": self.experience,
            "available_days": self.get_available_days(),
            "available_time": self.get_available_time(),
            "status": self.status,
            "created_at": self.created_at.isoformat(),
        }

    @property
    def is_available(self) -> bool:
        return self.status == "active"
