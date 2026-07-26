from datetime import datetime

from database.db import db
from models.appointment import Appointment, ACTIVE_APPOINTMENT_STATUSES, APPOINTMENT_STATUSES
from models.doctor import Doctor
from models.notification import Notification
from utils.validators import (
    ValidationError,
    validate_required_fields,
    parse_date,
    parse_time,
    day_name_to_index,
    normalize_day_name,
)
from middleware.error_handlers import NotFoundError, ConflictError


class AppointmentService:
    @staticmethod
    def _get_doctor(doctor_id: str) -> Doctor:
        doctor = Doctor.query.get(doctor_id)
        if not doctor:
            raise NotFoundError("Doctor not found")
        return doctor

    @staticmethod
    def validate_doctor_availability(
        doctor: Doctor,
        appointment_date,
        appointment_time,
    ) -> None:
        if not doctor.is_available:
            raise ConflictError(
                f"Doctor {doctor.name} is not available for booking",
                {"doctor_id": ["Doctor is not active"]},
            )

        day_index = appointment_date.weekday()
        available_days = [day_name_to_index(d) for d in doctor.get_available_days()]
        available_days = [d for d in available_days if d is not None]

        if day_index not in available_days:
            day_name = normalize_day_name(
                appointment_date.strftime("%A").lower()
            )
            raise ConflictError(
                f"Doctor is not available on {day_name}",
                {
                    "appointment_date": [
                        f"Doctor unavailable on {day_name}. Available: {', '.join(doctor.get_available_days())}"
                    ]
                },
            )

        time_range = doctor.get_available_time()
        start_str = time_range.get("start")
        end_str = time_range.get("end")

        if not start_str or not end_str:
            raise ConflictError(
                "Doctor has no configured available hours",
                {"doctor_id": ["No available hours configured"]},
            )

        start_time = parse_time(start_str, "available_time.start")
        end_time = parse_time(end_str, "available_time.end")

        if appointment_time < start_time or appointment_time >= end_time:
            raise ConflictError(
                f"Time slot must be between {start_str} and {end_str}",
                {
                    "appointment_time": [
                        f"Must be between {start_str} and {end_str}"
                    ]
                },
            )

    @staticmethod
    def check_double_booking(
        doctor_id: str,
        appointment_date,
        appointment_time,
        exclude_appointment_id: str | None = None,
    ) -> None:
        query = Appointment.query.filter(
            Appointment.doctor_id == doctor_id,
            Appointment.appointment_date == appointment_date,
            Appointment.appointment_time == appointment_time,
            Appointment.status.in_(ACTIVE_APPOINTMENT_STATUSES),
        )

        if exclude_appointment_id:
            query = query.filter(Appointment.id != exclude_appointment_id)

        existing = query.first()
        if existing:
            raise ConflictError(
                "This time slot is already booked for the selected doctor",
                {
                    "appointment_time": [
                        "Double booking not allowed for this doctor and slot"
                    ]
                },
            )

    @staticmethod
    def get_all(
        page: int = 1,
        per_page: int = 20,
        patient_id: str | None = None,
        doctor_id: str | None = None,
        status: str | None = None,
    ) -> tuple[list[dict], int]:
        query = Appointment.query

        if patient_id:
            query = query.filter_by(patient_id=patient_id)
        if doctor_id:
            query = query.filter_by(doctor_id=doctor_id)
        if status:
            query = query.filter_by(status=status)

        query = query.order_by(
            Appointment.appointment_date.desc(),
            Appointment.appointment_time.desc(),
        )

        total = query.count()
        appointments = query.offset((page - 1) * per_page).limit(per_page).all()
        return [a.to_dict(include_relations=True) for a in appointments], total

    @staticmethod
    def get_by_id(appointment_id: str) -> Appointment:
        appointment = Appointment.query.get(appointment_id)
        if not appointment:
            raise NotFoundError("Appointment not found")
        return appointment

    @staticmethod
    def book(patient_id: str, data: dict) -> Appointment:
        validate_required_fields(
            data,
            [
                "doctor_id",
                "appointment_date",
                "appointment_time",
                "department",
            ],
        )

        doctor = AppointmentService._get_doctor(data["doctor_id"])
        appointment_date = parse_date(data["appointment_date"], "appointment_date")
        appointment_time = parse_time(data["appointment_time"], "appointment_time")

        if appointment_date < datetime.now().date():
            raise ValidationError(
                "Cannot book appointments in the past",
                {"appointment_date": ["Must be today or a future date"]},
            )

        AppointmentService.validate_doctor_availability(
            doctor, appointment_date, appointment_time
        )
        AppointmentService.check_double_booking(
            doctor.id, appointment_date, appointment_time
        )

        appointment = Appointment(
            patient_id=patient_id,
            doctor_id=doctor.id,
            appointment_date=appointment_date,
            appointment_time=appointment_time,
            department=data["department"].strip(),
            reason=data.get("reason"),
            status="scheduled",
        )

        db.session.add(appointment)

        notification = Notification(
            patient_id=patient_id,
            title="Appointment Booked",
            body=(
                f"Your appointment with Dr. {doctor.name} on "
                f"{appointment_date.isoformat()} at "
                f"{appointment_time.strftime('%H:%M')} has been scheduled."
            ),
        )
        db.session.add(notification)
        db.session.commit()

        return appointment

    @staticmethod
    def update(appointment_id: str, data: dict, patient_id: str | None = None) -> Appointment:
        appointment = AppointmentService.get_by_id(appointment_id)

        if patient_id and appointment.patient_id != patient_id:
            from middleware.error_handlers import ForbiddenError

            raise ForbiddenError("You can only modify your own appointments")

        if appointment.status in ("completed", "cancelled"):
            raise ConflictError(f"Cannot update a {appointment.status} appointment")

        doctor_id = data.get("doctor_id", appointment.doctor_id)
        doctor = AppointmentService._get_doctor(doctor_id)

        appointment_date = (
            parse_date(data["appointment_date"], "appointment_date")
            if "appointment_date" in data
            else appointment.appointment_date
        )
        appointment_time = (
            parse_time(data["appointment_time"], "appointment_time")
            if "appointment_time" in data
            else appointment.appointment_time
        )

        if appointment_date < datetime.now().date():
            raise ValidationError(
                "Cannot set appointment date in the past",
                {"appointment_date": ["Must be today or a future date"]},
            )

        AppointmentService.validate_doctor_availability(
            doctor, appointment_date, appointment_time
        )
        AppointmentService.check_double_booking(
            doctor.id,
            appointment_date,
            appointment_time,
            exclude_appointment_id=appointment.id,
        )

        if "doctor_id" in data:
            appointment.doctor_id = doctor.id
        if "department" in data and data["department"]:
            appointment.department = data["department"].strip()
        if "reason" in data:
            appointment.reason = data["reason"]
        if "status" in data and data["status"]:
            if data["status"] not in APPOINTMENT_STATUSES:
                raise ValidationError(
                    "Invalid status",
                    {"status": [f"Must be one of: {', '.join(APPOINTMENT_STATUSES)}"]},
                )
            appointment.status = data["status"]

        appointment.appointment_date = appointment_date
        appointment.appointment_time = appointment_time

        db.session.commit()
        return appointment

    @staticmethod
    def cancel(appointment_id: str, patient_id: str | None = None) -> Appointment:
        appointment = AppointmentService.get_by_id(appointment_id)

        if patient_id and appointment.patient_id != patient_id:
            from middleware.error_handlers import ForbiddenError

            raise ForbiddenError("You can only cancel your own appointments")

        if appointment.status == "cancelled":
            raise ConflictError("Appointment is already cancelled")

        if appointment.status == "completed":
            raise ConflictError("Cannot cancel a completed appointment")

        appointment.status = "cancelled"

        notification = Notification(
            patient_id=appointment.patient_id,
            title="Appointment Cancelled",
            body=f"Your appointment on {appointment.appointment_date.isoformat()} has been cancelled.",
        )
        db.session.add(notification)
        db.session.commit()

        return appointment

    @staticmethod
    def delete(appointment_id: str) -> None:
        appointment = AppointmentService.get_by_id(appointment_id)
        db.session.delete(appointment)
        db.session.commit()
