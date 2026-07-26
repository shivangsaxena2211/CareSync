from flask import request

from services.notification_service import NotificationService
from utils.response import success_response, paginated_response


class NotificationController:
    @staticmethod
    def list(current_patient):
        page = request.args.get("page", 1, type=int)
        per_page = min(request.args.get("per_page", 20, type=int), 100)
        unread_only = request.args.get("unread_only", "false").lower() in (
            "true",
            "1",
            "yes",
        )

        items, total = NotificationService.get_all(
            patient_id=current_patient.id,
            page=page,
            per_page=per_page,
            unread_only=unread_only,
        )
        return paginated_response(items, total, page, per_page)

    @staticmethod
    def get(current_patient, notification_id):
        notification = NotificationService.get_by_id(notification_id)
        if notification.patient_id != current_patient.id:
            from middleware.error_handlers import ForbiddenError

            raise ForbiddenError("You can only view your own notifications")
        return success_response(notification.to_dict())

    @staticmethod
    def create(current_patient):
        data = request.get_json(silent=True) or {}
        data["patient_id"] = current_patient.id
        notification = NotificationService.create(data)
        return success_response(
            notification.to_dict(),
            message="Notification created",
            status_code=201,
        )

    @staticmethod
    def update(current_patient, notification_id):
        data = request.get_json(silent=True) or {}
        notification = NotificationService.update(
            notification_id, data, patient_id=current_patient.id
        )
        return success_response(notification.to_dict(), message="Notification updated")

    @staticmethod
    def mark_read(current_patient, notification_id):
        notification = NotificationService.mark_as_read(
            notification_id, current_patient.id
        )
        return success_response(notification.to_dict(), message="Marked as read")

    @staticmethod
    def mark_all_read(current_patient):
        count = NotificationService.mark_all_read(current_patient.id)
        return success_response({"updated": count}, message="All notifications marked as read")

    @staticmethod
    def delete(current_patient, notification_id):
        NotificationService.delete(notification_id, patient_id=current_patient.id)
        return success_response(None, message="Notification deleted")
