from flask import Flask

from utils.response import error_response
from utils.validators import ValidationError


class NotFoundError(Exception):
    def __init__(self, message: str = "Resource not found"):
        self.message = message


class ForbiddenError(Exception):
    def __init__(self, message: str = "Forbidden"):
        self.message = message


class ConflictError(Exception):
    def __init__(self, message: str, errors: dict | None = None):
        self.message = message
        self.errors = errors


def register_error_handlers(app: Flask) -> None:
    @app.errorhandler(ValidationError)
    def handle_validation_error(error: ValidationError):
        return error_response(error.message, error.status_code, error.errors or None)

    @app.errorhandler(NotFoundError)
    def handle_not_found(error: NotFoundError):
        return error_response(error.message, 404)

    @app.errorhandler(ForbiddenError)
    def handle_forbidden(error: ForbiddenError):
        return error_response(error.message, 403)

    @app.errorhandler(ConflictError)
    def handle_conflict(error: ConflictError):
        return error_response(error.message, 409, error.errors)

    @app.errorhandler(404)
    def handle_http_not_found(_error):
        return error_response("Endpoint not found", 404)

    @app.errorhandler(405)
    def handle_method_not_allowed(_error):
        return error_response("Method not allowed", 405)

    @app.errorhandler(500)
    def handle_internal_error(_error):
        return error_response("Internal server error", 500)
