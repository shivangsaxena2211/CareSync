import jwt
from functools import wraps

from flask import request

from models.patient import Patient
from utils.jwt_utils import decode_token
from utils.response import error_response


def token_required(f):
    """
    JWT access-token guard.

    Returns 401 for missing, expired, or invalid tokens.
    Clients should refresh using POST /auth/refresh when access token expires.
    """

    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get("Authorization", "")
        if not auth_header.startswith("Bearer "):
            return error_response("Authorization token required", 401)

        token = auth_header.split(" ", 1)[1]

        try:
            payload = decode_token(token)
            if payload.get("type") != "access":
                return error_response("Invalid token type", 401)

            patient = Patient.query.get(payload["sub"])
            if not patient or not patient.is_active:
                return error_response("Patient not found or inactive", 401)

        except jwt.ExpiredSignatureError:
            return error_response(
                "Token has expired. Please refresh your session.", 401
            )
        except jwt.InvalidTokenError:
            return error_response("Invalid token", 401)

        return f(current_patient=patient, *args, **kwargs)

    return decorated
