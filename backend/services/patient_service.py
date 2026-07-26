from database.db import db
from models.patient import Patient
from utils.validators import (
    ValidationError,
    validate_email,
    validate_phone,
    validate_password,
    validate_required_fields,
)
from middleware.error_handlers import NotFoundError, ConflictError


class PatientService:
    @staticmethod
    def get_all(page: int = 1, per_page: int = 20) -> tuple[list[dict], int]:
        query = Patient.query.filter_by(is_active=True).order_by(Patient.created_at.desc())
        total = query.count()
        patients = query.offset((page - 1) * per_page).limit(per_page).all()
        return [p.to_dict() for p in patients], total

    @staticmethod
    def get_by_id(patient_id: str) -> Patient:
        patient = Patient.query.get(patient_id)
        if not patient:
            raise NotFoundError("Patient not found")
        return patient

    @staticmethod
    def create(data: dict) -> Patient:
        validate_required_fields(
            data,
            [
                "patient_id",
                "full_name",
                "age",
                "gender",
                "phone",
                "email",
                "password",
            ],
        )

        email = validate_email(data["email"])
        phone = validate_phone(data["phone"])
        password = validate_password(data["password"])

        if Patient.query.filter_by(email=email).first():
            raise ConflictError("Email already exists", {"email": ["Already exists"]})

        if Patient.query.filter_by(patient_id=data["patient_id"]).first():
            raise ConflictError(
                "Patient ID already exists",
                {"patient_id": ["Already exists"]},
            )

        age = int(data["age"])
        if age <= 0 or age > 150:
            raise ValidationError("Invalid age", {"age": ["Must be between 1 and 150"]})

        patient = Patient(
            patient_id=data["patient_id"].strip(),
            full_name=data["full_name"].strip(),
            age=age,
            gender=data["gender"].strip().lower(),
            phone=phone,
            email=email,
            blood_group=data.get("blood_group"),
            address=data.get("address"),
            emergency_contact=data.get("emergency_contact"),
        )
        patient.set_password(password)

        db.session.add(patient)
        db.session.commit()
        return patient

    @staticmethod
    def update(patient_id: str, data: dict) -> Patient:
        patient = PatientService.get_by_id(patient_id)

        if "email" in data and data["email"]:
            email = validate_email(data["email"])
            existing = Patient.query.filter_by(email=email).first()
            if existing and existing.id != patient.id:
                raise ConflictError("Email already exists", {"email": ["Already exists"]})
            patient.email = email

        if "phone" in data and data["phone"]:
            patient.phone = validate_phone(data["phone"])

        if "full_name" in data and data["full_name"]:
            patient.full_name = data["full_name"].strip()

        if "age" in data and data["age"] is not None:
            age = int(data["age"])
            if age <= 0 or age > 150:
                raise ValidationError("Invalid age", {"age": ["Must be between 1 and 150"]})
            patient.age = age

        if "gender" in data and data["gender"]:
            patient.gender = data["gender"].strip().lower()

        if "blood_group" in data:
            patient.blood_group = data["blood_group"]

        if "address" in data:
            patient.address = data["address"]

        if "emergency_contact" in data:
            patient.emergency_contact = data["emergency_contact"]

        if "password" in data and data["password"]:
            patient.set_password(validate_password(data["password"]))

        db.session.commit()
        return patient

    @staticmethod
    def delete(patient_id: str) -> None:
        patient = PatientService.get_by_id(patient_id)
        patient.is_active = False
        db.session.commit()

    @staticmethod
    def ensure_access(current_patient: Patient, target_id: str) -> None:
        if current_patient.id != target_id:
            from middleware.error_handlers import ForbiddenError

            raise ForbiddenError("You can only access your own profile")
