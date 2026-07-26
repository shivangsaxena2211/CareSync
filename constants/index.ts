
export const APP_NAME = "CareSync";
export const HOSPITAL_NAME = "SRMS IMS Hospital";
export const HOSPITAL_TAGLINE = "Patient Schedule Tracking";

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ?? "http://10.0.2.2:5000/api/v1";

export const STORAGE_KEYS = {
  ACCESS_TOKEN: "caresync_access_token",
  REFRESH_TOKEN: "caresync_refresh_token",
  PATIENT_PROFILE: "caresync_patient_profile",
  THEME_MODE: "caresync_theme_mode",
  SETTINGS: "caresync_settings",
  QUERY_CACHE: "caresync_query_cache",
} as const;

export const QUERY_KEYS = {
  auth: {
    me: ["auth", "me"] as const,
  },
  appointments: {
    all: (params?: object) => ["appointments", params ?? {}] as const,
    detail: (id: string) => ["appointments", id] as const,
  },
  doctors: {
    all: (params?: object) => ["doctors", params ?? {}] as const,
    detail: (id: string) => ["doctors", id] as const,
  },
  followUps: {
    all: (params?: object) => ["follow-ups", params ?? {}] as const,
    detail: (id: string) => ["follow-ups", id] as const,
  },
  notifications: {
    all: (params?: object) => ["notifications", params ?? {}] as const,
  },
  patients: {
    detail: (id: string) => ["patients", id] as const,
  },
} as const;

export const APPOINTMENT_STATUS_FILTERS = [
  { label: "All", value: "" },
  { label: "Scheduled", value: "scheduled" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
] as const;

export const DEPARTMENTS = [
  "Cardiology",
  "General Medicine",
  "Orthopedics",
  "Pediatrics",
  "Neurology",
  "Dermatology",
  "ENT",
  "Gynecology",
] as const;

export const GENDER_OPTIONS = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
  { label: "Other", value: "other" },
] as const;

export const BLOOD_GROUPS = [
  "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-",
] as const;

export const DOCTOR_AVATAR_COLORS = [
  "#0D9488", "#2563EB", "#7C3AED", "#DB2777", "#EA580C", "#059669",
] as const;

export function getDoctorAvatarUrl(name: string, index = 0): string {
  const bg = DOCTOR_AVATAR_COLORS[index % DOCTOR_AVATAR_COLORS.length].replace("#", "");
  const encoded = encodeURIComponent(name);
  return `https://ui-avatars.com/api/?name=${encoded}&background=${bg}&color=fff&size=256&bold=true`;
}

export const TIME_SLOTS = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "12:00", "12:30", "14:00", "14:30", "15:00", "15:30",
  "16:00", "16:30", "17:00",
] as const;

export const NOTIFICATION_CHANNELS = {
  APPOINTMENT_REMINDERS: "appointment-reminders",
  FOLLOW_UPS: "follow-up-reminders",
} as const;

/** Demo credentials for B.Tech project presentation */
export const DEMO_CREDENTIALS = {
  email: "patient1@demo.com",
  password: "Demo@1234",
} as const;
