from flask import Blueprint

from controllers.auth_controller import AuthController
from controllers.patient_controller import PatientController
from controllers.doctor_controller import DoctorController
from controllers.appointment_controller import AppointmentController
from controllers.follow_up_controller import FollowUpController
from controllers.notification_controller import NotificationController
from middleware.auth_middleware import token_required

API_PREFIX = "/api/v1"

auth_bp = Blueprint("auth", __name__, url_prefix=f"{API_PREFIX}/auth")
patients_bp = Blueprint("patients", __name__, url_prefix=f"{API_PREFIX}/patients")
doctors_bp = Blueprint("doctors", __name__, url_prefix=f"{API_PREFIX}/doctors")
appointments_bp = Blueprint(
    "appointments", __name__, url_prefix=f"{API_PREFIX}/appointments"
)
follow_ups_bp = Blueprint(
    "follow_ups", __name__, url_prefix=f"{API_PREFIX}/follow-ups"
)
notifications_bp = Blueprint(
    "notifications", __name__, url_prefix=f"{API_PREFIX}/notifications"
)

# ── Auth (public + protected) ──────────────────────────────────────────────
auth_bp.add_url_rule("/register", view_func=AuthController.register, methods=["POST"])
auth_bp.add_url_rule("/login", view_func=AuthController.login, methods=["POST"])
auth_bp.add_url_rule("/refresh", view_func=AuthController.refresh, methods=["POST"])
auth_bp.add_url_rule(
    "/forgot-password", view_func=AuthController.forgot_password, methods=["POST"]
)
auth_bp.add_url_rule(
    "/reset-password", view_func=AuthController.reset_password, methods=["POST"]
)
auth_bp.add_url_rule(
    "/me", view_func=token_required(AuthController.me), methods=["GET"]
)
auth_bp.add_url_rule(
    "/logout", view_func=token_required(AuthController.logout), methods=["POST"]
)

# ── Patients CRUD ──────────────────────────────────────────────────────────
patients_bp.add_url_rule(
    "", view_func=token_required(PatientController.list), methods=["GET"]
)
patients_bp.add_url_rule(
    "", view_func=token_required(PatientController.create), methods=["POST"]
)
patients_bp.add_url_rule(
    "/<patient_id>",
    view_func=token_required(PatientController.get),
    methods=["GET"],
)
patients_bp.add_url_rule(
    "/<patient_id>",
    view_func=token_required(PatientController.update),
    methods=["PUT", "PATCH"],
)
patients_bp.add_url_rule(
    "/<patient_id>",
    view_func=token_required(PatientController.delete),
    methods=["DELETE"],
)

# ── Doctors CRUD ───────────────────────────────────────────────────────────
doctors_bp.add_url_rule("", view_func=DoctorController.list, methods=["GET"])
doctors_bp.add_url_rule(
    "", view_func=token_required(DoctorController.create), methods=["POST"]
)
doctors_bp.add_url_rule("/<doctor_id>", view_func=DoctorController.get, methods=["GET"])
doctors_bp.add_url_rule(
    "/<doctor_id>",
    view_func=token_required(DoctorController.update),
    methods=["PUT", "PATCH"],
)
doctors_bp.add_url_rule(
    "/<doctor_id>",
    view_func=token_required(DoctorController.delete),
    methods=["DELETE"],
)

# ── Appointments CRUD + booking ────────────────────────────────────────────
appointments_bp.add_url_rule(
    "", view_func=token_required(AppointmentController.list), methods=["GET"]
)
appointments_bp.add_url_rule(
    "", view_func=token_required(AppointmentController.book), methods=["POST"]
)
appointments_bp.add_url_rule(
    "/<appointment_id>",
    view_func=token_required(AppointmentController.get),
    methods=["GET"],
)
appointments_bp.add_url_rule(
    "/<appointment_id>",
    view_func=token_required(AppointmentController.update),
    methods=["PUT", "PATCH"],
)
appointments_bp.add_url_rule(
    "/<appointment_id>/cancel",
    view_func=token_required(AppointmentController.cancel),
    methods=["PATCH"],
)
appointments_bp.add_url_rule(
    "/<appointment_id>",
    view_func=token_required(AppointmentController.delete),
    methods=["DELETE"],
)

# ── Follow-ups CRUD ────────────────────────────────────────────────────────
follow_ups_bp.add_url_rule(
    "", view_func=token_required(FollowUpController.list), methods=["GET"]
)
follow_ups_bp.add_url_rule(
    "", view_func=token_required(FollowUpController.create), methods=["POST"]
)
follow_ups_bp.add_url_rule(
    "/<follow_up_id>",
    view_func=token_required(FollowUpController.get),
    methods=["GET"],
)
follow_ups_bp.add_url_rule(
    "/<follow_up_id>",
    view_func=token_required(FollowUpController.update),
    methods=["PUT", "PATCH"],
)
follow_ups_bp.add_url_rule(
    "/<follow_up_id>",
    view_func=token_required(FollowUpController.delete),
    methods=["DELETE"],
)

# ── Notifications CRUD ─────────────────────────────────────────────────────
notifications_bp.add_url_rule(
    "", view_func=token_required(NotificationController.list), methods=["GET"]
)
notifications_bp.add_url_rule(
    "", view_func=token_required(NotificationController.create), methods=["POST"]
)
notifications_bp.add_url_rule(
    "/read-all",
    view_func=token_required(NotificationController.mark_all_read),
    methods=["PATCH"],
)
notifications_bp.add_url_rule(
    "/<notification_id>",
    view_func=token_required(NotificationController.get),
    methods=["GET"],
)
notifications_bp.add_url_rule(
    "/<notification_id>",
    view_func=token_required(NotificationController.update),
    methods=["PUT", "PATCH"],
)
notifications_bp.add_url_rule(
    "/<notification_id>/read",
    view_func=token_required(NotificationController.mark_read),
    methods=["PATCH"],
)
notifications_bp.add_url_rule(
    "/<notification_id>",
    view_func=token_required(NotificationController.delete),
    methods=["DELETE"],
)


def register_blueprints(app):
    app.register_blueprint(auth_bp)
    app.register_blueprint(patients_bp)
    app.register_blueprint(doctors_bp)
    app.register_blueprint(appointments_bp)
    app.register_blueprint(follow_ups_bp)
    app.register_blueprint(notifications_bp)
