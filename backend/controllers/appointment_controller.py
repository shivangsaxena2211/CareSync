from flask import request

from services.appointment_service import AppointmentService
from utils.response import success_response, paginated_response


class AppointmentController:
    @staticmethod
    def list(current_patient):
        page = request.args.get("page", 1, type=int)
        per_page = min(request.args.get("per_page", 20, type=int), 100)
        doctor_id = request.args.get("doctor_id")
        status = request.args.get("status")

        items, total = AppointmentService.get_all(
            page=page,
            per_page=per_page,
            patient_id=current_patient.id,
            doctor_id=doctor_id,
            status=status,
        )
        return paginated_response(items, total, page, per_page)

    @staticmethod
    def get(current_patient, appointment_id):
        appointment = AppointmentService.get_by_id(appointment_id)
        if appointment.patient_id != current_patient.id:
            from middleware.error_handlers import ForbiddenError

            raise ForbiddenError("You can only view your own appointments")
        return success_response(appointment.to_dict(include_relations=True))

    @staticmethod
    def book(current_patient):
        data = request.get_json(silent=True) or {}
        appointment = AppointmentService.book(current_patient.id, data)
        return success_response(
            appointment.to_dict(include_relations=True),
            message="Appointment booked successfully",
            status_code=201,
        )

    @staticmethod
    def update(current_patient, appointment_id):
        data = request.get_json(silent=True) or {}
        appointment = AppointmentService.update(
            appointment_id, data, patient_id=current_patient.id
        )
        return success_response(
            appointment.to_dict(include_relations=True),
            message="Appointment updated",
        )

    @staticmethod
    def cancel(current_patient, appointment_id):
        appointment = AppointmentService.cancel(
            appointment_id, patient_id=current_patient.id
        )
        return success_response(
            appointment.to_dict(include_relations=True),
            message="Appointment cancelled",
        )

    @staticmethod
    def delete(current_patient, appointment_id):
        appointment = AppointmentService.get_by_id(appointment_id)
        if appointment.patient_id != current_patient.id:
            from middleware.error_handlers import ForbiddenError

            raise ForbiddenError("You can only delete your own appointments")
        AppointmentService.delete(appointment_id)
        return success_response(None, message="Appointment deleted")
