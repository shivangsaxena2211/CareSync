import apiClient from "./api.client";
import { storageService } from "./storage.service";
import type {
  ApiResponse,
  AuthResponse,
  AuthTokens,
  ForgotPasswordResponse,
  LoginCredentials,
  Patient,
  RegisterPayload,
  ResetPasswordPayload,
  UpdatePatientPayload,
} from "@/types";

export const authService = {
  async login(credentials: LoginCredentials): Promise<Patient> {
  console.log("1. Sending login request...");

  const { data } = await apiClient.post<ApiResponse<AuthResponse>>(
    "/auth/login",
    credentials
  );

  console.log("2. Login response received");
  console.log(data);

  console.log("3. Saving tokens...");
  await storageService.setTokens(
    data.data.access_token,
    data.data.refresh_token
  );
  console.log("4. Tokens saved");

  console.log("5. Saving patient...");
  await storageService.setPatient(data.data.patient);
  console.log("6. Patient saved");

  console.log("7. Returning patient");
  return data.data.patient;
},


  async register(payload: RegisterPayload): Promise<Patient> {
    const { data } = await apiClient.post<ApiResponse<AuthResponse>>(
      "/auth/register",
      payload
    );
    await storageService.setTokens(data.data.access_token, data.data.refresh_token);
    await storageService.setPatient(data.data.patient);
    return data.data.patient;
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post("/auth/logout");
    } finally {
      await storageService.clearAuth();
    }
  },

  async getMe(): Promise<Patient> {
    const { data } = await apiClient.get<ApiResponse<Patient>>("/auth/me");
    await storageService.setPatient(data.data);
    return data.data;
  },

  async forgotPassword(email: string): Promise<ForgotPasswordResponse> {
    const { data } = await apiClient.post<ApiResponse<ForgotPasswordResponse>>(
      "/auth/forgot-password",
      { email }
    );
    return data.data;
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<void> {
    await apiClient.post("/auth/reset-password", payload);
  },

  async refreshToken(refreshToken: string): Promise<AuthTokens> {
    const { data } = await apiClient.post<ApiResponse<AuthTokens>>("/auth/refresh", {
      refresh_token: refreshToken,
    });
    return data.data;
  },
};

export const patientService = {
  async getById(id: string): Promise<Patient> {
    const { data } = await apiClient.get<ApiResponse<Patient>>(`/patients/${id}`);
    return data.data;
  },

  async update(id: string, payload: UpdatePatientPayload): Promise<Patient> {
    const { data } = await apiClient.patch<ApiResponse<Patient>>(
      `/patients/${id}`,
      payload
    );
    await storageService.setPatient(data.data);
    return data.data;
  },
};
