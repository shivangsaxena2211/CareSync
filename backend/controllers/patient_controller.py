from flask import request

from services.patient_service import PatientService
from utils.response import success_response, paginated_response


class PatientController:
    @staticmethod
    def list(current_patient):
        page = request.args.get("page", 1, type=int)
        per_page = min(request.args.get("per_page", 20, type=int), 100)
        items, total = PatientService.get_all(page, per_page)
        return paginated_response(items, total, page, per_page)

    @staticmethod
    def get(current_patient, patient_id):
        PatientService.ensure_access(current_patient, patient_id)
        patient = PatientService.get_by_id(patient_id)
        return success_response(patient.to_dict())

    @staticmethod
    def create(current_patient):
        data = request.get_json(silent=True) or {}
        patient = PatientService.create(data)
        return success_response(
            patient.to_dict(),
            message="Patient created",
            status_code=201,
        )

    @staticmethod
    def update(current_patient, patient_id):
        PatientService.ensure_access(current_patient, patient_id)
        data = request.get_json(silent=True) or {}
        patient = PatientService.update(patient_id, data)
        return success_response(patient.to_dict(), message="Patient updated")

    @staticmethod
    def delete(current_patient, patient_id):
        PatientService.ensure_access(current_patient, patient_id)
        PatientService.delete(patient_id)
        return success_response(None, message="Patient deactivated")
