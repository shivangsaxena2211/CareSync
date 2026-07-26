import jwt

from database.db import db
from models.patient import Patient
from utils.jwt_utils import create_token_pair, create_reset_token, decode_token
from utils.validators import (
    ValidationError,
    validate_email,
    validate_phone,
    validate_password,
    validate_required_fields,
)
from utils.security import sanitize_string, sanitize_email, sanitize_phone, sanitize_patient_id
from middleware.error_handlers import NotFoundError, ConflictError


class AuthService:
    @staticmethod
    def register(data: dict) -> tuple[Patient, dict]:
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

        email = validate_email(sanitize_email(data["email"]))
        phone = validate_phone(sanitize_phone(data["phone"]))
        password = validate_password(data["password"])

        if Patient.query.filter_by(email=email).first():
            raise ConflictError("Email already registered", {"email": ["Already exists"]})

        patient_id = sanitize_patient_id(data["patient_id"])
        if Patient.query.filter_by(patient_id=patient_id).first():
            raise ConflictError(
                "Patient ID already registered",
                {"patient_id": ["Already exists"]},
            )

        try:
            age = int(data["age"])
            if age <= 0 or age > 150:
                raise ValueError
        except (TypeError, ValueError) as exc:
            raise ValidationError("Invalid age", {"age": ["Must be between 1 and 150"]}) from exc

        patient = Patient(
            patient_id=patient_id,
            full_name=sanitize_string(data["full_name"], 150),
            age=age,
            gender=sanitize_string(data["gender"], 20).lower(),
            phone=phone,
            email=email,
            blood_group=sanitize_string(data.get("blood_group", ""), 10) or None,
            address=sanitize_string(data.get("address", ""), 500) or None,
            emergency_contact=sanitize_phone(data.get("emergency_contact", "")) or None,
        )
        patient.set_password(password)

        db.session.add(patient)
        db.session.commit()

        tokens = create_token_pair(patient.id)
        return patient, tokens

    @staticmethod
    def login(email: str, password: str) -> tuple[Patient, dict]:
        if not email or not password:
            raise ValidationError(
                "Email and password are required",
                {"email": ["Required"], "password": ["Required"]},
            )

        patient = Patient.query.filter_by(email=validate_email(email)).first()
        if not patient or not patient.check_password(password):
            raise ValidationError("Invalid email or password", status_code=401)

        if not patient.is_active:
            raise ValidationError("Account is deactivated", status_code=403)

        tokens = create_token_pair(patient.id)
        return patient, tokens

    @staticmethod
    def refresh(refresh_token: str) -> dict:
        if not refresh_token:
            raise ValidationError(
                "Refresh token is required",
                {"refresh_token": ["Required"]},
            )

        try:
            payload = decode_token(refresh_token)
            if payload.get("type") != "refresh":
                raise ValidationError("Invalid refresh token")

            patient = Patient.query.get(payload["sub"])
            if not patient or not patient.is_active:
                raise ValidationError("Patient not found or inactive", status_code=401)

            return create_token_pair(patient.id)
        except jwt.InvalidTokenError as exc:
            raise ValidationError("Invalid refresh token", status_code=401) from exc

    @staticmethod
    def forgot_password(email: str) -> dict:
        if not email:
            raise ValidationError("Email is required", {"email": ["Required"]})

        email = validate_email(email)
        patient = Patient.query.filter_by(email=email).first()

        # Always return success to prevent email enumeration
        if not patient:
            return {"message": "If the email exists, a reset link has been sent."}

        reset_token = create_reset_token(patient.id)
        return {
            "message": "If the email exists, a reset link has been sent.",
            "reset_token": reset_token,
        }

    @staticmethod
    def reset_password(token: str, new_password: str) -> None:
        if not token or not new_password:
            raise ValidationError(
                "Token and new password are required",
                {"token": ["Required"], "password": ["Required"]},
            )

        password = validate_password(new_password)

        try:
            payload = decode_token(token)
            if payload.get("type") != "reset":
                raise ValidationError("Invalid reset token")

            patient = Patient.query.get(payload["sub"])
            if not patient:
                raise NotFoundError("Patient not found")

            patient.set_password(password)
            db.session.commit()
        except jwt.ExpiredSignatureError as exc:
            raise ValidationError("Reset token has expired", status_code=401) from exc
        except jwt.InvalidTokenError as exc:
            raise ValidationError("Invalid reset token", status_code=401) from exc
