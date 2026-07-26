from database.db import db
from models.base import BaseModel, TimestampMixin


APPOINTMENT_STATUSES = ("scheduled", "confirmed", "completed", "cancelled")
ACTIVE_APPOINTMENT_STATUSES = ("scheduled", "confirmed")


class Appointment(BaseModel, TimestampMixin):
    __tablename__ = "appointments"

    patient_id = db.Column(
        db.String(36),
        db.ForeignKey("patients.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    doctor_id = db.Column(
        db.String(36),
        db.ForeignKey("doctors.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    appointment_date = db.Column(db.Date, nullable=False, index=True)
    appointment_time = db.Column(db.Time, nullable=False)
    department = db.Column(db.String(120), nullable=False)
    reason = db.Column(db.Text, nullable=True)
    status = db.Column(
        db.String(20),
        nullable=False,
        default="scheduled",
        index=True,
    )

    patient = db.relationship("Patient", back_populates="appointments")
    doctor = db.relationship("Doctor", back_populates="appointments")
    follow_ups = db.relationship(
        "FollowUp",
        back_populates="appointment",
        lazy="dynamic",
        cascade="all, delete-orphan",
    )

    __table_args__ = (
        db.Index(
            "ix_appointment_doctor_slot",
            "doctor_id",
            "appointment_date",
            "appointment_time",
        ),
    )

    def to_dict(self, include_relations: bool = False) -> dict:
        data = {
            "id": self.id,
            "patient_id": self.patient_id,
            "doctor_id": self.doctor_id,
            "appointment_date": self.appointment_date.isoformat(),
            "appointment_time": self.appointment_time.strftime("%H:%M"),
            "department": self.department,
            "reason": self.reason,
            "status": self.status,
            "created_at": self.created_at.isoformat(),
        }
        if include_relations:
            data["patient"] = self.patient.to_dict() if self.patient else None
            data["doctor"] = self.doctor.to_dict() if self.doctor else None
        return data
