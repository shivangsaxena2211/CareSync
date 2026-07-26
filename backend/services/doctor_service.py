from database.db import db
from models.doctor import Doctor
from utils.validators import (
    ValidationError,
    validate_required_fields,
    validate_available_days,
    validate_available_time,
)
from middleware.error_handlers import NotFoundError, ConflictError


class DoctorService:
    @staticmethod
    def get_all(
        page: int = 1,
        per_page: int = 20,
        department: str | None = None,
        status: str | None = None,
    ) -> tuple[list[dict], int]:
        query = Doctor.query
        if department:
            query = query.filter(Doctor.department.ilike(f"%{department}%"))
        if status:
            query = query.filter_by(status=status)
        query = query.order_by(Doctor.name)

        total = query.count()
        doctors = query.offset((page - 1) * per_page).limit(per_page).all()
        return [d.to_dict() for d in doctors], total

    @staticmethod
    def get_by_id(doctor_id: str) -> Doctor:
        doctor = Doctor.query.get(doctor_id)
        if not doctor:
            raise NotFoundError("Doctor not found")
        return doctor

    @staticmethod
    def get_by_doctor_code(doctor_code: str) -> Doctor:
        doctor = Doctor.query.filter_by(doctor_id=doctor_code).first()
        if not doctor:
            raise NotFoundError("Doctor not found")
        return doctor

    @staticmethod
    def create(data: dict) -> Doctor:
        validate_required_fields(
            data,
            [
                "doctor_id",
                "name",
                "department",
                "specialization",
                "available_days",
                "available_time",
            ],
        )

        if Doctor.query.filter_by(doctor_id=data["doctor_id"]).first():
            raise ConflictError(
                "Doctor ID already exists",
                {"doctor_id": ["Already exists"]},
            )

        days = validate_available_days(data["available_days"])
        time_range = validate_available_time(data["available_time"])

        doctor = Doctor(
            doctor_id=data["doctor_id"].strip(),
            name=data["name"].strip(),
            department=data["department"].strip(),
            specialization=data["specialization"].strip(),
            qualification=data.get("qualification"),
            experience=data.get("experience"),
            status=data.get("status", "active"),
        )
        doctor.set_available_days(days)
        doctor.set_available_time(time_range)

        db.session.add(doctor)
        db.session.commit()
        return doctor

    @staticmethod
    def update(doctor_id: str, data: dict) -> Doctor:
        doctor = DoctorService.get_by_id(doctor_id)

        if "name" in data and data["name"]:
            doctor.name = data["name"].strip()

        if "department" in data and data["department"]:
            doctor.department = data["department"].strip()

        if "specialization" in data and data["specialization"]:
            doctor.specialization = data["specialization"].strip()

        if "qualification" in data:
            doctor.qualification = data["qualification"]

        if "experience" in data and data["experience"] is not None:
            doctor.experience = int(data["experience"])

        if "available_days" in data and data["available_days"] is not None:
            doctor.set_available_days(validate_available_days(data["available_days"]))

        if "available_time" in data and data["available_time"] is not None:
            doctor.set_available_time(validate_available_time(data["available_time"]))

        if "status" in data and data["status"]:
            if data["status"] not in ("active", "inactive", "on_leave"):
                raise ValidationError(
                    "Invalid status",
                    {"status": ["Must be active, inactive, or on_leave"]},
                )
            doctor.status = data["status"]

        db.session.commit()
        return doctor

    @staticmethod
    def delete(doctor_id: str) -> None:
        doctor = DoctorService.get_by_id(doctor_id)
        doctor.status = "inactive"
        db.session.commit()
