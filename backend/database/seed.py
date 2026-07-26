"""
Comprehensive database seeder for CareSync demo / B.Tech project presentation.

Seeds when the database is empty (or when SEED_FORCE=true):
  - 10 Doctors
  - 30 Patients  (demo login: patient1@demo.com / Demo@1234)
  - 50 Appointments
  - 20 Follow-ups
  - Sample notifications

SQL injection protection: all inserts use SQLAlchemy ORM (parameterized queries).
"""

import os
import random
from datetime import date, time, timedelta, datetime, timezone

from database.db import db
from models.patient import Patient
from models.doctor import Doctor
from models.appointment import Appointment
from models.follow_up import FollowUp
from models.notification import Notification

# ── Demo credentials (use for presentation) ──────────────────────────────────
DEMO_EMAIL = "patient1@demo.com"
DEMO_PASSWORD = "Demo@1234"

DEPARTMENTS = [
    "Cardiology",
    "General Medicine",
    "Orthopedics",
    "Pediatrics",
    "Neurology",
    "Dermatology",
    "ENT",
    "Gynecology",
]

DOCTORS_DATA = [
    ("DOC-001", "Dr. Rajesh Kumar", "Cardiology", "Interventional Cardiology", "MD, DM", 15),
    ("DOC-002", "Dr. Priya Sharma", "General Medicine", "Internal Medicine", "MD (Medicine)", 10),
    ("DOC-003", "Dr. Amit Verma", "Orthopedics", "Joint Replacement", "MS (Ortho)", 12),
    ("DOC-004", "Dr. Sneha Patel", "Pediatrics", "Child Health", "MD (Pediatrics)", 8),
    ("DOC-005", "Dr. Vikram Singh", "Neurology", "Neuro Physician", "DM (Neurology)", 14),
    ("DOC-006", "Dr. Ananya Reddy", "Dermatology", "Clinical Dermatology", "MD (Derma)", 7),
    ("DOC-007", "Dr. Mohit Gupta", "ENT", "Otology", "MS (ENT)", 11),
    ("DOC-008", "Dr. Kavita Joshi", "Gynecology", "Obstetrics", "MS (OBG)", 13),
    ("DOC-009", "Dr. Rahul Mehta", "Cardiology", "Electrophysiology", "DM (Cardiology)", 9),
    ("DOC-010", "Dr. Sunita Devi", "General Medicine", "Diabetology", "MD, Fellowship", 16),
]

SCHEDULES = [
    (["monday", "wednesday", "friday"], {"start": "09:00", "end": "13:00"}),
    (["tuesday", "thursday", "saturday"], {"start": "10:00", "end": "16:00"}),
    (
        ["monday", "tuesday", "wednesday", "thursday", "friday"],
        {"start": "09:00", "end": "17:00"},
    ),
    (["monday", "wednesday", "friday"], {"start": "14:00", "end": "18:00"}),
]

STATUSES = ["scheduled", "confirmed", "completed", "cancelled"]
ACTIVE_STATUSES = ["scheduled", "confirmed"]
TIME_SLOTS = ["09:00", "09:30", "10:00", "10:30", "11:00", "14:00", "14:30", "15:00", "16:00"]
GENDERS = ["male", "female", "other"]
BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"]
FIRST_NAMES = [
    "Aarav", "Vivaan", "Ananya", "Diya", "Arjun", "Isha", "Rohan", "Priya",
    "Karan", "Neha", "Rahul", "Pooja", "Amit", "Sneha", "Vikram", "Kavita",
    "Mohit", "Sunita", "Rajesh", "Meera", "Suresh", "Lakshmi", "Deepak", "Nisha",
    "Sanjay", "Rekha", "Manoj", "Geeta", "Alok", "Shweta",
]
LAST_NAMES = [
    "Sharma", "Verma", "Patel", "Singh", "Kumar", "Gupta", "Reddy", "Joshi",
    "Mehta", "Devi", "Yadav", "Mishra", "Chauhan", "Tiwari", "Agarwal",
]


def _should_seed() -> bool:
    force = os.environ.get("SEED_FORCE", "false").lower() == "true"
    if force:
        return True
    return Patient.query.count() == 0


def seed_all():
    """Populate database with demo dataset."""
    if not _should_seed():
        return

    if os.environ.get("SEED_FORCE", "false").lower() == "true":
        _clear_data()

    doctors = _seed_doctors()
    patients = _seed_patients()
    appointments = _seed_appointments(doctors, patients)
    _seed_follow_ups(appointments)
    _seed_notifications(patients, appointments)

    db.session.commit()
    print(
        f"[CareSync Seed] Done: {len(doctors)} doctors, {len(patients)} patients, "
        f"{len(appointments)} appointments"
    )
    print(f"[CareSync Seed] Demo login → {DEMO_EMAIL} / {DEMO_PASSWORD}")


def _clear_data():
    """Clear all tables (development reseed only)."""
    Notification.query.delete()
    FollowUp.query.delete()
    Appointment.query.delete()
    Patient.query.delete()
    Doctor.query.delete()
    db.session.commit()


def _seed_doctors() -> list[Doctor]:
    doctors = []
    for i, (doc_id, name, dept, spec, qual, exp) in enumerate(DOCTORS_DATA):
        schedule = SCHEDULES[i % len(SCHEDULES)]
        doctor = Doctor(
            doctor_id=doc_id,
            name=name,
            department=dept,
            specialization=spec,
            qualification=qual,
            experience=exp,
            status="active",
        )
        doctor.set_available_days(schedule[0])
        doctor.set_available_time(schedule[1])
        doctors.append(doctor)
        db.session.add(doctor)
    db.session.flush()
    return doctors


def _seed_patients() -> list[Patient]:
    patients = []

    for i in range(30):
        first = FIRST_NAMES[i % len(FIRST_NAMES)]
        last = LAST_NAMES[i % len(LAST_NAMES)]
        patient = Patient(
            patient_id=f"PAT-{str(i + 1).zfill(3)}",
            full_name=f"{first} {last}",
            age=random.randint(18, 75),
            gender=random.choice(GENDERS),
            phone=f"98765{str(i).zfill(5)}",
            email=f"patient{i + 1}@demo.com",
            blood_group=random.choice(BLOOD_GROUPS),
            address=f"SRMS Campus Area, Bareilly, UP - Block {i + 1}",
            emergency_contact=f"98760{str(i).zfill(5)}",
        )
        # First patient uses known demo password for presentations
        patient.set_password(DEMO_PASSWORD if i == 0 else "Demo@1234")
        patients.append(patient)
        db.session.add(patient)

    db.session.flush()
    return patients


def _seed_appointments(doctors: list[Doctor], patients: list[Patient]) -> list[Appointment]:
    appointments = []
    today = date.today()

    for i in range(50):
        doctor = doctors[i % len(doctors)]
        patient = patients[i % len(patients)]

        # Mix past, today, and future appointments
        day_offset = random.randint(-30, 30)
        appt_date = today + timedelta(days=day_offset)
        appt_time = time(
            hour=int(random.choice(TIME_SLOTS).split(":")[0]),
            minute=int(random.choice(TIME_SLOTS).split(":")[1]),
        )

        if day_offset < 0:
            status = random.choice(["completed", "cancelled", "completed"])
        elif day_offset == 0:
            status = random.choice(ACTIVE_STATUSES)
        else:
            status = random.choice(ACTIVE_STATUSES + ["scheduled"])

        appointment = Appointment(
            patient_id=patient.id,
            doctor_id=doctor.id,
            appointment_date=appt_date,
            appointment_time=appt_time,
            department=doctor.department,
            reason=random.choice([
                "Routine checkup",
                "Follow-up visit",
                "Chest pain evaluation",
                "Joint pain consultation",
                "Skin allergy",
                "Headache and dizziness",
                "Annual health screening",
                "Post-surgery review",
            ]),
            status=status,
        )
        appointments.append(appointment)
        db.session.add(appointment)

    db.session.flush()
    return appointments


def _seed_follow_ups(appointments: list[Appointment]):
    # Pick 20 appointments (prefer completed/scheduled) for follow-ups
    eligible = [a for a in appointments if a.status in ("completed", "confirmed", "scheduled")]
    selected = random.sample(eligible, min(20, len(eligible)))
    today = date.today()

    for appt in selected:
        follow_up = FollowUp(
            appointment_id=appt.id,
            next_visit=appt.appointment_date + timedelta(days=random.randint(7, 45)),
            notes=random.choice([
                "Review lab reports",
                "Check medication response",
                "Physiotherapy follow-up",
                "Blood pressure monitoring",
                "Repeat ECG if needed",
                None,
            ]),
            completed=random.choice([True, False, False]),
        )
        db.session.add(follow_up)


def _seed_notifications(patients: list[Patient], appointments: list[Appointment]):
    for appt in appointments[:15]:
        notification = Notification(
            patient_id=appt.patient_id,
            title="Appointment Reminder",
            body=(
                f"Your appointment on {appt.appointment_date.isoformat()} "
                f"at {appt.appointment_time.strftime('%H:%M')} is {appt.status}."
            ),
            read=random.choice([True, False]),
        )
        db.session.add(notification)

    # Welcome notification for demo patient
    demo = patients[0]
    db.session.add(
        Notification(
            patient_id=demo.id,
            title="Welcome to CareSync",
            body="Your SRMS IMS Hospital patient portal is ready. Book your first OPD visit today!",
            read=False,
        )
    )


# Backward-compatible alias
def seed_doctors():
    seed_all()
