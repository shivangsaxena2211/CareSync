"""
Input sanitization utilities.
All user-facing strings are stripped and length-limited before persistence.
SQL injection is prevented by SQLAlchemy ORM (parameterized queries) — never use raw SQL with user input.
"""

import re
import html

EMAIL_REGEX = re.compile(r"^[\w\.-]+@[\w\.-]+\.\w+$")


def sanitize_string(value: str | None, max_length: int = 500) -> str:
    """Strip whitespace, unescape HTML entities, and enforce max length."""
    if not value:
        return ""
    cleaned = html.unescape(str(value).strip())
    return cleaned[:max_length]


def sanitize_email(value: str | None) -> str:
    return sanitize_string(value, 120).lower()


def sanitize_phone(value: str | None) -> str:
    return re.sub(r"[^\d+\-\s()]", "", sanitize_string(value, 20))


def sanitize_patient_id(value: str | None) -> str:
    return re.sub(r"[^A-Za-z0-9\-]", "", sanitize_string(value, 50))


def sanitize_dict(data: dict, field_limits: dict | None = None) -> dict:
    """Sanitize all string values in a request payload dict."""
    limits = field_limits or {}
    result = {}
    for key, value in data.items():
        if isinstance(value, str):
            result[key] = sanitize_string(value, limits.get(key, 500))
        else:
            result[key] = value
    return result
