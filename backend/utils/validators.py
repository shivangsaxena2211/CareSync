import re
from datetime import datetime


EMAIL_REGEX = re.compile(r"^[\w\.-]+@[\w\.-]+\.\w+$")
PHONE_REGEX = re.compile(r"^[0-9+\-\s()]{10,20}$")
DAY_NAMES = {
    "monday": 0,
    "tuesday": 1,
    "wednesday": 2,
    "thursday": 3,
    "friday": 4,
    "saturday": 5,
    "sunday": 6,
}


class ValidationError(Exception):
    def __init__(self, message: str, errors: dict | None = None, status_code: int = 422):
        super().__init__(message)
        self.message = message
        self.errors = errors or {}
        self.status_code = status_code


def validate_email(email: str) -> str:
    email = (email or "").strip().lower()
    if not email or not EMAIL_REGEX.match(email):
        raise ValidationError("Invalid email address", {"email": ["Invalid email format"]})
    return email


def validate_phone(phone: str) -> str:
    phone = (phone or "").strip()
    if not phone or not PHONE_REGEX.match(phone):
        raise ValidationError("Invalid phone number", {"phone": ["Invalid phone format"]})
    return phone


def validate_password(password: str) -> str:
    if not password or len(password) < 8:
        raise ValidationError(
            "Password must be at least 8 characters",
            {"password": ["Password must be at least 8 characters"]},
        )
    if not re.search(r"[A-Z]", password):
        raise ValidationError(
            "Password must contain an uppercase letter",
            {"password": ["Must contain an uppercase letter"]},
        )
    if not re.search(r"[0-9]", password):
        raise ValidationError(
            "Password must contain a number",
            {"password": ["Must contain a number"]},
        )
    return password


def parse_date(value: str, field: str = "date"):
    if not value:
        raise ValidationError(f"{field} is required", {field: ["Required"]})
    try:
        return datetime.strptime(value, "%Y-%m-%d").date()
    except ValueError as exc:
        raise ValidationError(
            f"Invalid {field} format. Use YYYY-MM-DD",
            {field: ["Invalid date format"]},
        ) from exc


def parse_time(value: str, field: str = "time"):
    if not value:
        raise ValidationError(f"{field} is required", {field: ["Required"]})
    try:
        return datetime.strptime(value, "%H:%M").time()
    except ValueError as exc:
        raise ValidationError(
            f"Invalid {field} format. Use HH:MM",
            {field: ["Invalid time format"]},
        ) from exc


def normalize_day_name(day: str) -> str:
    return day.strip().lower()


def day_name_to_index(day: str) -> int | None:
    return DAY_NAMES.get(normalize_day_name(day))


def validate_available_days(days: list) -> list:
    if not isinstance(days, list) or not days:
        raise ValidationError(
            "available_days must be a non-empty list",
            {"available_days": ["Required non-empty list"]},
        )
    normalized = []
    for day in days:
        key = normalize_day_name(str(day))
        if key not in DAY_NAMES:
            raise ValidationError(
                f"Invalid day: {day}",
                {"available_days": [f"Invalid day: {day}"]},
            )
        if key not in normalized:
            normalized.append(key)
    return normalized


def validate_available_time(time_range: dict) -> dict:
    if not isinstance(time_range, dict):
        raise ValidationError(
            "available_time must be an object with start and end",
            {"available_time": ["Invalid format"]},
        )
    start = time_range.get("start")
    end = time_range.get("end")
    if not start or not end:
        raise ValidationError(
            "available_time requires start and end",
            {"available_time": ["start and end are required"]},
        )
    start_time = parse_time(start, "start")
    end_time = parse_time(end, "end")
    if start_time >= end_time:
        raise ValidationError(
            "start must be before end",
            {"available_time": ["start must be before end"]},
        )
    return {"start": start, "end": end}


def validate_required_fields(data: dict, fields: list) -> dict:
    errors = {}
    for field in fields:
        value = data.get(field)
        if value is None or (isinstance(value, str) and not value.strip()):
            errors[field] = ["Required"]
    if errors:
        raise ValidationError("Validation failed", errors)
    return data
