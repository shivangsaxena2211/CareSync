# CareSync — Patient Schedule Tracking App

**SRMS IMS Hospital** · B.Tech Final Year Project

A full-stack mobile application for OPD appointment management, doctor scheduling, follow-up tracking, and patient notifications.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    CareSync Mobile App                   │
│         Expo · React Native · TypeScript · NativeWind    │
│    JWT Auth · React Query · Expo Notifications · Offline   │
└────────────────────────┬────────────────────────────────┘
                         │ REST API (JSON)
                         ▼
┌─────────────────────────────────────────────────────────┐
│                    Flask Backend API                     │
│       Python · SQLAlchemy · JWT · SQLite · MVC           │
└────────────────────────┬────────────────────────────────┘
                         │
                         ▼
                  ┌─────────────┐
                  │  SQLite DB   │
                  │  caresync.db │
                  └─────────────┘
```

---

## Quick Start (Local Development)

### Prerequisites

- Node.js 18+
- Python 3.11+
- Expo Go app (for mobile testing) or Android Studio / Xcode

### Step 1 — Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
pip install -r requirements.txt
copy .env.example .env
python app.py
```

✅ Server: http://localhost:5000  
✅ Health: http://localhost:5000/health

### Step 2 — Frontend

```bash
# From project root
npm install
copy .env.example .env
npx expo start
```

Press `a` for Android emulator or scan QR with Expo Go.

### Step 3 — Login

| Email | Password |
|-------|----------|
| **patient1@demo.com** | **Demo@1234** |

---

## Demo Dataset (Auto-Seeded)

| Entity | Count |
|--------|-------|
| Doctors | 10 |
| Patients | 30 |
| Appointments | 50 |
| Follow-ups | 20 |
| Notifications | 16+ |

Reseed: `python backend/scripts/reseed.py`

---

## Project Structure

```
CareSync/
├── app/                    # Expo Router screens
├── components/             # UI + feature components
├── providers/              # Auth, Theme, Network
├── hooks/                  # React Query hooks
├── services/               # API + notifications
├── utils/                  # Validation, errors, sanitize
├── constants/              # Design tokens
├── types/                  # TypeScript types
├── backend/                # Flask REST API
│   ├── models/             # SQLAlchemy ORM
│   ├── controllers/        # Request handlers
│   ├── services/           # Business logic
│   ├── routes/             # API blueprints
│   ├── middleware/         # JWT + errors
│   ├── database/           # DB + seed data
│   └── scripts/reseed.py
├── frontend/README.md      # Mobile app docs
└── backend/README.md       # API docs
```

---

## Features

### Patient Features
- Register / Login / Forgot Password
- Book OPD appointments with doctor availability validation
- View, reschedule, and cancel appointments
- Browse doctors by department
- Follow-up visit tracker
- Push notification reminders (1 hour before appointment)
- Profile editing and settings

### Technical Features
- JWT authentication with auto-refresh
- Persistent login (SecureStore)
- Offline-first with React Query cache
- Network detection + offline banner
- Error boundaries + retry mechanisms
- Loading skeletons + success animations
- Input sanitization (client + server)
- SQL injection protection (SQLAlchemy ORM)
- Dark mode support

---

## API Documentation

Full endpoint reference: [backend/API.md](backend/API.md)

Base URL: `http://localhost:5000/api/v1`

---

## Security Audit Summary

| Area | Status | Details |
|------|--------|---------|
| SQL Injection | ✅ Protected | SQLAlchemy parameterized queries only |
| Password Storage | ✅ Hashed | Werkzeug PBKDF2 |
| JWT | ✅ Implemented | Access (1h) + Refresh (30d) + auto-refresh |
| Input Sanitization | ✅ Both sides | `utils/security.py` + `utils/sanitize.ts` |
| CORS | ✅ Configured | Environment-based origins |
| Security Headers | ✅ Set | X-Frame-Options, nosniff, etc. |
| Auth Guard | ✅ Routes protected | `@token_required` middleware |
| Error Handling | ✅ Centralized | Flask error handlers + ApiError class |

---

## B.Tech Project Presentation Guide

1. **Introduction** — Problem: manual OPD scheduling at SRMS IMS Hospital
2. **Architecture** — Show diagram above (Mobile → API → SQLite)
3. **Demo Login** — patient1@demo.com / Demo@1234
4. **Home Dashboard** — Upcoming appointments, follow-ups, quick actions
5. **Book Appointment** — Select doctor → validate availability → success animation
6. **Doctor Module** — 10 seeded doctors with schedules
7. **Notifications** — Appointment reminders
8. **Backend** — Show API health endpoint + seeded data counts
9. **Security** — JWT, sanitization, ORM
10. **Conclusion** — Scalable MVC architecture, offline support

---

## Documentation

- [Backend README](backend/README.md)
- [Frontend README](frontend/README.md)
- [API Reference](backend/API.md)

---

## License

Academic project — SRMS IMS Hospital / B.Tech Final Year
