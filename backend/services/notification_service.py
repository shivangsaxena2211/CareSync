from database.db import db
from models.notification import Notification
from utils.validators import validate_required_fields
from middleware.error_handlers import NotFoundError, ForbiddenError


class NotificationService:
    @staticmethod
    def get_all(
        patient_id: str,
        page: int = 1,
        per_page: int = 20,
        unread_only: bool = False,
    ) -> tuple[list[dict], int]:
        query = Notification.query.filter_by(patient_id=patient_id)

        if unread_only:
            query = query.filter_by(read=False)

        query = query.order_by(Notification.created_at.desc())
        total = query.count()
        notifications = query.offset((page - 1) * per_page).limit(per_page).all()
        return [n.to_dict() for n in notifications], total

    @staticmethod
    def get_by_id(notification_id: str) -> Notification:
        notification = Notification.query.get(notification_id)
        if not notification:
            raise NotFoundError("Notification not found")
        return notification

    @staticmethod
    def create(data: dict) -> Notification:
        validate_required_fields(data, ["patient_id", "title", "body"])

        notification = Notification(
            patient_id=data["patient_id"],
            title=data["title"].strip(),
            body=data["body"].strip(),
            read=data.get("read", False),
        )

        db.session.add(notification)
        db.session.commit()
        return notification

    @staticmethod
    def update(
        notification_id: str,
        data: dict,
        patient_id: str | None = None,
    ) -> Notification:
        notification = NotificationService.get_by_id(notification_id)

        if patient_id and notification.patient_id != patient_id:
            raise ForbiddenError("You can only modify your own notifications")

        if "title" in data and data["title"]:
            notification.title = data["title"].strip()

        if "body" in data and data["body"]:
            notification.body = data["body"].strip()

        if "read" in data and data["read"] is not None:
            notification.read = bool(data["read"])

        db.session.commit()
        return notification

    @staticmethod
    def mark_as_read(notification_id: str, patient_id: str) -> Notification:
        notification = NotificationService.get_by_id(notification_id)

        if notification.patient_id != patient_id:
            raise ForbiddenError("You can only modify your own notifications")

        notification.read = True
        db.session.commit()
        return notification

    @staticmethod
    def mark_all_read(patient_id: str) -> int:
        count = (
            Notification.query.filter_by(patient_id=patient_id, read=False)
            .update({"read": True})
        )
        db.session.commit()
        return count

    @staticmethod
    def delete(notification_id: str, patient_id: str | None = None) -> None:
        notification = NotificationService.get_by_id(notification_id)

        if patient_id and notification.patient_id != patient_id:
            raise ForbiddenError("You can only delete your own notifications")

        db.session.delete(notification)
        db.session.commit()
