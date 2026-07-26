from flask import request

from services.follow_up_service import FollowUpService
from utils.response import success_response, paginated_response


class FollowUpController:
    @staticmethod
    def list(current_patient):
        page = request.args.get("page", 1, type=int)
        per_page = min(request.args.get("per_page", 20, type=int), 100)
        appointment_id = request.args.get("appointment_id")
        completed = request.args.get("completed")

        if completed is not None:
            completed = completed.lower() in ("true", "1", "yes")

        items, total = FollowUpService.get_all(
            page=page,
            per_page=per_page,
            patient_id=current_patient.id,
            appointment_id=appointment_id,
            completed=completed,
        )

        return paginated_response(items, total, page, per_page)

    @staticmethod
    def get(current_patient, follow_up_id):
        follow_up = FollowUpService.get_by_id(follow_up_id)
        if follow_up.appointment.patient_id != current_patient.id:
            from middleware.error_handlers import ForbiddenError

            raise ForbiddenError("You can only view your own follow-ups")
        return success_response(follow_up.to_dict(include_appointment=True))

    @staticmethod
    def create(current_patient):
        data = request.get_json(silent=True) or {}
        follow_up = FollowUpService.create(data, patient_id=current_patient.id)
        return success_response(
            follow_up.to_dict(include_appointment=True),
            message="Follow-up created",
            status_code=201,
        )

    @staticmethod
    def update(current_patient, follow_up_id):
        data = request.get_json(silent=True) or {}
        follow_up = FollowUpService.update(
            follow_up_id, data, patient_id=current_patient.id
        )
        return success_response(
            follow_up.to_dict(include_appointment=True),
            message="Follow-up updated",
        )

    @staticmethod
    def delete(current_patient, follow_up_id):
        FollowUpService.delete(follow_up_id, patient_id=current_patient.id)
        return success_response(None, message="Follow-up deleted")
