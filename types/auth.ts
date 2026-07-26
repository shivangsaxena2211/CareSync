import type { AuthTokens } from "./api";

export interface Patient {
  id: string;
  patient_id: string;
  full_name: string;
  age: number;
  gender: string;
  phone: string;
  email: string;
  blood_group?: string;
  address?: string;
  emergency_contact?: string;
  is_active?: boolean;
  created_at: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterPayload {
  patient_id: string;
  full_name: string;
  age: number;
  gender: string;
  phone: string;
  email: string;
  password: string;
  blood_group?: string;
  address?: string;
  emergency_contact?: string;
}

export interface UpdatePatientPayload {
  full_name?: string;
  age?: number;
  gender?: string;
  phone?: string;
  email?: string;
  blood_group?: string;
  address?: string;
  emergency_contact?: string;
  password?: string;
}

export interface AuthResponse extends AuthTokens {
  patient: Patient;
}

export interface ForgotPasswordResponse {
  message: string;
  reset_token?: string;
}

export interface ResetPasswordPayload {
  token: string;
  password: string;
}
