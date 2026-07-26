from database.db import db
from models.base import BaseModel


class FollowUp(BaseModel):
    __tablename__ = "follow_ups"

    appointment_id = db.Column(
        db.String(36),
        db.ForeignKey("appointments.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    next_visit = db.Column(db.Date, nullable=False)
    notes = db.Column(db.Text, nullable=True)
    completed = db.Column(db.Boolean, default=False, nullable=False)

    appointment = db.relationship("Appointment", back_populates="follow_ups")

    def to_dict(self, include_appointment: bool = False) -> dict:
        data = {
            "id": self.id,
            "appointment_id": self.appointment_id,
            "next_visit": self.next_visit.isoformat(),
            "notes": self.notes,
            "completed": self.completed,
        }
        if include_appointment and self.appointment:
            data["appointment"] = self.appointment.to_dict(include_relations=True)
        return data
