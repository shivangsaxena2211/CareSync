from flask import request

from services.doctor_service import DoctorService
from utils.response import success_response, paginated_response


class DoctorController:
    @staticmethod
    def list():
        page = request.args.get("page", 1, type=int)
        per_page = min(request.args.get("per_page", 20, type=int), 100)
        department = request.args.get("department")
        status = request.args.get("status", "active")

        items, total = DoctorService.get_all(page, per_page, department, status)
        return paginated_response(items, total, page, per_page)

    @staticmethod
    def get(doctor_id):
        doctor = DoctorService.get_by_id(doctor_id)
        return success_response(doctor.to_dict())

    @staticmethod
    def create(current_patient):
        data = request.get_json(silent=True) or {}
        doctor = DoctorService.create(data)
        return success_response(
            doctor.to_dict(),
            message="Doctor created",
            status_code=201,
        )

    @staticmethod
    def update(current_patient, doctor_id):
        data = request.get_json(silent=True) or {}
        doctor = DoctorService.update(doctor_id, data)
        return success_response(doctor.to_dict(), message="Doctor updated")

    @staticmethod
    def delete(current_patient, doctor_id):
        DoctorService.delete(doctor_id)
        return success_response(None, message="Doctor deactivated")
