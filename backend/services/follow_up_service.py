from database.db import db
from models.follow_up import FollowUp
from models.appointment import Appointment
from utils.validators import validate_required_fields, parse_date
from middleware.error_handlers import NotFoundError, ForbiddenError


class FollowUpService:
    @staticmethod
    def get_all(
        page: int = 1,
        per_page: int = 20,
        patient_id: str | None = None,
        appointment_id: str | None = None,
        completed: bool | None = None,
    ) -> tuple[list[dict], int]:
        from models.appointment import Appointment

        query = FollowUp.query.join(Appointment)

        if patient_id:
            query = query.filter(Appointment.patient_id == patient_id)
        if appointment_id:
            query = query.filter(FollowUp.appointment_id == appointment_id)
        if completed is not None:
            query = query.filter(FollowUp.completed == completed)

        query = query.order_by(FollowUp.next_visit.desc())
        total = query.count()
        follow_ups = query.offset((page - 1) * per_page).limit(per_page).all()
        return [f.to_dict(include_appointment=True) for f in follow_ups], total

    @staticmethod
    def get_by_id(follow_up_id: str) -> FollowUp:
        follow_up = FollowUp.query.get(follow_up_id)
        if not follow_up:
            raise NotFoundError("Follow-up not found")
        return follow_up

    @staticmethod
    def create(data: dict, patient_id: str | None = None) -> FollowUp:
        validate_required_fields(data, ["appointment_id", "next_visit"])

        appointment = Appointment.query.get(data["appointment_id"])
        if not appointment:
            raise NotFoundError("Appointment not found")

        if patient_id and appointment.patient_id != patient_id:
            raise ForbiddenError("You can only create follow-ups for your appointments")

        follow_up = FollowUp(
            appointment_id=appointment.id,
            next_visit=parse_date(data["next_visit"], "next_visit"),
            notes=data.get("notes"),
            completed=data.get("completed", False),
        )

        db.session.add(follow_up)
        db.session.commit()
        return follow_up

    @staticmethod
    def update(follow_up_id: str, data: dict, patient_id: str | None = None) -> FollowUp:
        follow_up = FollowUpService.get_by_id(follow_up_id)

        if patient_id and follow_up.appointment.patient_id != patient_id:
            raise ForbiddenError("You can only modify your own follow-ups")

        if "next_visit" in data and data["next_visit"]:
            follow_up.next_visit = parse_date(data["next_visit"], "next_visit")

        if "notes" in data:
            follow_up.notes = data["notes"]

        if "completed" in data and data["completed"] is not None:
            follow_up.completed = bool(data["completed"])

        db.session.commit()
        return follow_up

    @staticmethod
    def delete(follow_up_id: str, patient_id: str | None = None) -> None:
        follow_up = FollowUpService.get_by_id(follow_up_id)

        if patient_id and follow_up.appointment.patient_id != patient_id:
            raise ForbiddenError("You can only delete your own follow-ups")

        db.session.delete(follow_up)
        db.session.commit()
