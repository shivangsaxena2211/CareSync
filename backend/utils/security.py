"""
Input sanitization utilities.

All database access uses SQLAlchemy ORM with parameterized queries,
which prevents SQL injection. These helpers sanitize user-facing strings
before persistence and validation.
"""

import re
import html
import secrets
import string


# Strip control characters and limit length
_CONTROL_CHARS = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")


def sanitize_string(value: str | None, max_length: int = 500) -> str:
    """Clean and truncate a string field."""
    if not value:
        return ""
    cleaned = _CONTROL_CHARS.sub("", str(value).strip())
    return html.escape(cleaned[:max_length])


def sanitize_email(value: str | None) -> str:
    """Normalize email to lowercase stripped form."""
    if not value:
        return ""
    return sanitize_string(value.lower(), max_length=120)


def sanitize_phone(value: str | None) -> str:
    """Keep only valid phone characters."""
    if not value:
        return ""
    return re.sub(r"[^0-9+\-\s()]", "", value.strip())[:20]


def sanitize_patient_id(value: str | None) -> str:
    """Alphanumeric patient/doctor IDs only."""
    if not value:
        return ""
    return re.sub(r"[^a-zA-Z0-9\-]", "", value.strip())[:50]


def sanitize_dict(data: dict, string_fields: list[str], max_length: int = 500) -> dict:
    """Sanitize selected string fields in a request payload."""
    result = dict(data)
    for field in string_fields:
        if field in result and isinstance(result[field], str):
            result[field] = sanitize_string(result[field], max_length)
    return result


def generate_secure_token(length: int = 32) -> str:
    alphabet = string.ascii_letters + string.digits
    return "".join(secrets.choice(alphabet) for _ in range(length))
