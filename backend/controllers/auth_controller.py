from flask import request

from services.auth_service import AuthService
from utils.response import success_response


class AuthController:
    @staticmethod
    def register():
        data = request.get_json(silent=True) or {}
        patient, tokens = AuthService.register(data)
        return success_response(
            {**tokens, "patient": patient.to_dict()},
            message="Registration successful",
            status_code=201,
        )

    @staticmethod
    def login():
        data = request.get_json(silent=True) or {}
        patient, tokens = AuthService.login(
            data.get("email", ""),
            data.get("password", ""),
        )
        return success_response({**tokens, "patient": patient.to_dict()})

    @staticmethod
    def refresh():
        data = request.get_json(silent=True) or {}
        tokens = AuthService.refresh(data.get("refresh_token", ""))
        return success_response(tokens)

    @staticmethod
    def forgot_password():
        data = request.get_json(silent=True) or {}
        result = AuthService.forgot_password(data.get("email", ""))
        response_data = {"message": result["message"]}
        if "reset_token" in result:
            response_data["reset_token"] = result["reset_token"]
        return success_response(response_data)

    @staticmethod
    def reset_password():
        data = request.get_json(silent=True) or {}
        AuthService.reset_password(
            data.get("token", ""),
            data.get("password", ""),
        )
        return success_response(None, message="Password reset successful")

    @staticmethod
    def me(current_patient):
        return success_response(current_patient.to_dict())

    @staticmethod
    def logout():
        return success_response(None, message="Logged out successfully")
