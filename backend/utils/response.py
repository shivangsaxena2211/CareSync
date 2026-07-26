from flask import jsonify


def success_response(data=None, message=None, status_code=200):
    body: dict = {"success": True}
    if data is not None:
        body["data"] = data
    if message:
        body["message"] = message
    return jsonify(body), status_code


def error_response(message, status_code=400, errors=None):
    body: dict = {"success": False, "message": message}
    if errors:
        body["errors"] = errors
    return jsonify(body), status_code


def paginated_response(items, total, page, per_page):
    total_pages = (total + per_page - 1) // per_page if per_page else 0
    return success_response(
        {
            "items": items,
            "total": total,
            "page": page,
            "per_page": per_page,
            "total_pages": total_pages,
        }
    )
