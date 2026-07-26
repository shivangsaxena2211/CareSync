import jwt
from datetime import datetime, timezone, timedelta
from flask import current_app


def _encode(payload: dict) -> str:
    return jwt.encode(payload, current_app.config["JWT_SECRET_KEY"], algorithm="HS256")


def create_access_token(patient_id: str) -> str:
    expires = datetime.now(timezone.utc) + current_app.config["JWT_ACCESS_TOKEN_EXPIRES"]
    return _encode(
        {
            "sub": patient_id,
            "type": "access",
            "exp": expires,
            "iat": datetime.now(timezone.utc),
        }
    )


def create_refresh_token(patient_id: str) -> str:
    expires = datetime.now(timezone.utc) + current_app.config["JWT_REFRESH_TOKEN_EXPIRES"]
    return _encode(
        {
            "sub": patient_id,
            "type": "refresh",
            "exp": expires,
            "iat": datetime.now(timezone.utc),
        }
    )


def create_reset_token(patient_id: str) -> str:
    expires = datetime.now(timezone.utc) + timedelta(
        minutes=current_app.config.get("JWT_RESET_TOKEN_MINUTES", 15)
    )
    return _encode(
        {
            "sub": patient_id,
            "type": "reset",
            "exp": expires,
            "iat": datetime.now(timezone.utc),
        }
    )


def decode_token(token: str) -> dict:
    return jwt.decode(
        token,
        current_app.config["JWT_SECRET_KEY"],
        algorithms=["HS256"],
    )


def create_token_pair(patient_id: str) -> dict:
    return {
        "access_token": create_access_token(patient_id),
        "refresh_token": create_refresh_token(patient_id),
    }
