# CareSync Backend API

Flask REST API for **SRMS IMS Hospital** — Patient Schedule Tracking.

## Tech Stack

- Python 3.11+ / Flask 3
- SQLAlchemy ORM + SQLite
- JWT Authentication (access + refresh tokens)
- Modular MVC architecture

## Quick Start

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
# source venv/bin/activate

pip install -r requirements.txt
copy .env.example .env        # Windows
python app.py
```

Server runs at **http://localhost:5000**

Health check: `GET http://localhost:5000/health`

## Demo Data (Auto-Seeded)

On first run, the database is populated with:

| Entity | Count |
|--------|-------|
| Doctors | 10 |
| Patients | 30 |
| Appointments | 50 |
| Follow-ups | 20 |
| Notifications | 16+ |

### Demo Login Credentials

| Field | Value |
|-------|-------|
| Email | `patient1@demo.com` |
| Password | `Demo@1234` |

### Force Reseed

```bash
# Delete existing DB and reseed
del database\caresync.db
python app.py

# Or use reseed script
python scripts/reseed.py
```

Set `SEED_FORCE=true` in `.env` to wipe and reseed on startup.

## Project Structure

```
backend/
├── app.py              # Application factory
├── config.py           # Environment configuration
├── requirements.txt
├── database/
│   ├── db.py           # SQLAlchemy init (parameterized queries)
│   └── seed.py         # Demo dataset seeder
├── models/             # ORM entities
├── routes/             # Blueprint registration
├── controllers/        # HTTP request handlers
├── services/           # Business logic
├── middleware/         # JWT auth + error handlers
├── utils/              # JWT, validation, sanitization
└── scripts/reseed.py     # Manual reseed utility
```

## Security

| Measure | Implementation |
|---------|----------------|
| SQL Injection | SQLAlchemy ORM (parameterized queries only) |
| Password Hashing | Werkzeug PBKDF2 |
| JWT | HS256 signed tokens with expiry |
| Input Sanitization | `utils/security.py` on all write endpoints |
| CORS | Configurable via `CORS_ORIGINS` |
| Security Headers | X-Content-Type-Options, X-Frame-Options, etc. |

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `FLASK_ENV` | development | Environment mode |
| `FLASK_PORT` | 5000 | Server port |
| `SECRET_KEY` | — | Flask secret |
| `JWT_SECRET_KEY` | — | JWT signing key |
| `JWT_ACCESS_TOKEN_HOURS` | 1 | Access token TTL |
| `JWT_REFRESH_TOKEN_DAYS` | 30 | Refresh token TTL |
| `DATABASE_URL` | sqlite:///database/caresync.db | Database URI |
| `SEED_DATA` | true | Auto-seed on startup |
| `SEED_FORCE` | false | Wipe and reseed |

## API Documentation

See [API.md](./API.md) for full endpoint reference.

## Architecture

```
Request → Route → Controller → Service → Model (SQLAlchemy) → SQLite
                     ↓
              Middleware (JWT)
                     ↓
              Error Handlers
```

## B.Tech Project Notes

- **Problem Statement**: OPD appointment management for hospital patients
- **Modules**: Auth, Appointments, Doctors, Follow-ups, Notifications
- **No-show prevention**: Double-booking validation + doctor availability checks
- **Scalability**: Service layer separation allows swapping SQLite → PostgreSQL
