# CareSync API Reference v1.0

**Base URL:** `http://localhost:5000/api/v1`  
**Health Check:** `GET /health`

---

## Response Format

### Success
```json
{
  "success": true,
  "data": { },
  "message": "optional message"
}
```

### Error
```json
{
  "success": false,
  "message": "Error description",
  "errors": { "field": ["reason"] }
}
```

### Paginated
```json
{
  "success": true,
  "data": {
    "items": [],
    "total": 50,
    "page": 1,
    "per_page": 20,
    "total_pages": 3
  }
}
```

---

## Authentication

All protected routes require header:
```
Authorization: Bearer <access_token>
```

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | No | Register new patient |
| POST | `/auth/login` | No | Login, returns JWT tokens |
| POST | `/auth/forgot-password` | No | Request password reset token |
| POST | `/auth/reset-password` | No | Reset password with token |
| POST | `/auth/refresh` | No | Refresh access token |
| GET | `/auth/me` | Yes | Get current patient profile |
| POST | `/auth/logout` | Yes | Logout (client clears tokens) |

### Register
```http
POST /auth/register
Content-Type: application/json

{
  "patient_id": "PAT-031",
  "full_name": "John Doe",
  "age": 35,
  "gender": "male",
  "phone": "9876543210",
  "email": "john@example.com",
  "password": "SecurePass1",
  "blood_group": "O+",
  "address": "Bareilly, UP",
  "emergency_contact": "9876543211"
}
```

### Login
```http
POST /auth/login

{ "email": "patient1@demo.com", "password": "Demo@1234" }
```

**Response:**
```json
{
  "success": true,
  "data": {
    "access_token": "eyJ...",
    "refresh_token": "eyJ...",
    "patient": { "id": "...", "full_name": "...", ... }
  }
}
```

### Token Refresh
```http
POST /auth/refresh

{ "refresh_token": "eyJ..." }
```

---

## Patients

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/patients` | Yes | List patients (paginated) |
| GET | `/patients/:id` | Yes | Get patient (own profile) |
| POST | `/patients` | Yes | Create patient |
| PATCH | `/patients/:id` | Yes | Update patient |
| DELETE | `/patients/:id` | Yes | Deactivate patient |

---

## Doctors

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/doctors` | No | List doctors (paginated) |
| GET | `/doctors/:id` | No | Get doctor details |
| POST | `/doctors` | Yes | Create doctor |
| PATCH | `/doctors/:id` | Yes | Update doctor |
| DELETE | `/doctors/:id` | Yes | Deactivate doctor |

**Query params:** `?department=Cardiology&status=active&page=1&per_page=20`

**Doctor object:**
```json
{
  "id": "uuid",
  "doctor_id": "DOC-001",
  "name": "Dr. Rajesh Kumar",
  "department": "Cardiology",
  "specialization": "Interventional Cardiology",
  "qualification": "MD, DM",
  "experience": 15,
  "available_days": ["monday", "wednesday", "friday"],
  "available_time": { "start": "09:00", "end": "13:00" },
  "status": "active"
}
```

---

## Appointments

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/appointments` | Yes | List own appointments |
| POST | `/appointments` | Yes | Book appointment |
| GET | `/appointments/:id` | Yes | Get appointment details |
| PATCH | `/appointments/:id` | Yes | Update/reschedule |
| PATCH | `/appointments/:id/cancel` | Yes | Cancel appointment |
| DELETE | `/appointments/:id` | Yes | Delete appointment |

### Book Appointment
```http
POST /appointments
Authorization: Bearer <token>

{
  "doctor_id": "uuid",
  "appointment_date": "2026-08-15",
  "appointment_time": "10:30",
  "department": "Cardiology",
  "reason": "Chest pain follow-up"
}
```

**Validation rules:**
- Doctor must be `active`
- Date must match doctor's `available_days`
- Time must be within `available_time` range
- No double booking (same doctor + date + time)
- Cannot book in the past

**Statuses:** `scheduled`, `confirmed`, `completed`, `cancelled`

---

## Follow-ups

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/follow-ups` | Yes | List follow-ups |
| POST | `/follow-ups` | Yes | Create follow-up |
| GET | `/follow-ups/:id` | Yes | Get follow-up |
| PATCH | `/follow-ups/:id` | Yes | Update follow-up |
| DELETE | `/follow-ups/:id` | Yes | Delete follow-up |

```http
POST /follow-ups

{
  "appointment_id": "uuid",
  "next_visit": "2026-09-01",
  "notes": "Review lab reports",
  "completed": false
}
```

---

## Notifications

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/notifications` | Yes | List notifications |
| POST | `/notifications` | Yes | Create notification |
| GET | `/notifications/:id` | Yes | Get notification |
| PATCH | `/notifications/:id` | Yes | Update notification |
| PATCH | `/notifications/:id/read` | Yes | Mark as read |
| PATCH | `/notifications/read-all` | Yes | Mark all as read |
| DELETE | `/notifications/:id` | Yes | Delete notification |

**Query params:** `?unread_only=true&page=1&per_page=20`

---

## HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad request |
| 401 | Unauthorized / token expired |
| 403 | Forbidden |
| 404 | Not found |
| 409 | Conflict (duplicate booking, email exists) |
| 422 | Validation error |
| 500 | Internal server error |

---

## Demo Data

After seeding, use these credentials:

```
Email:    patient1@demo.com
Password: Demo@1234
```

Dataset: 10 doctors, 30 patients, 50 appointments, 20 follow-ups.

---

## Security Notes

- All database queries use SQLAlchemy ORM (parameterized — no raw SQL)
- Passwords hashed with Werkzeug PBKDF2-SHA256
- JWT tokens signed with HS256
- Input sanitized via `utils/security.py` before persistence
- CORS configured per environment
- Security headers on all responses
