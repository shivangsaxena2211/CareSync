export type AppointmentStatus =
  | "scheduled"
  | "confirmed"
  | "completed"
  | "cancelled";

export interface Doctor {
  id: string;
  doctor_id: string;
  name: string;
  department: string;
  specialization: string;
  qualification?: string;
  experience?: number;
  available_days: string[];
  available_time: { start: string; end: string };
  status: string;
  created_at?: string;
}

export interface Appointment {
  id: string;
  patient_id: string;
  doctor_id: string;
  appointment_date: string;
  appointment_time: string;
  department: string;
  reason?: string;
  status: AppointmentStatus;
  created_at: string;
  doctor?: Doctor;
  patient?: import("./auth").Patient;
}

export interface FollowUp {
  id: string;
  appointment_id: string;
  next_visit: string;
  notes?: string;
  completed: boolean;
  appointment?: Appointment;
}

export interface Notification {
  id: string;
  patient_id: string;
  title: string;
  body: string;
  read: boolean;
  created_at: string;
}

export interface BookAppointmentPayload {
  doctor_id: string;
  appointment_date: string;
  appointment_time: string;
  department: string;
  reason?: string;
}

export interface CreateFollowUpPayload {
  appointment_id: string;
  next_visit: string;
  notes?: string;
  completed?: boolean;
}
