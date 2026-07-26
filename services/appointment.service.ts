import apiClient from "./api.client";
import type {
  ApiResponse,
  PaginatedResponse,
  PaginationParams,
  Appointment,
  BookAppointmentPayload,
  Doctor,
  FollowUp,
  CreateFollowUpPayload,
  Notification,
} from "@/types";

export const appointmentService = {
  async getAll(params?: PaginationParams & { status?: string }) {
    const { data } = await apiClient.get<ApiResponse<PaginatedResponse<Appointment>>>(
      "/appointments",
      { params }
    );
    return data.data;
  },

  async getById(id: string) {
    const { data } = await apiClient.get<ApiResponse<Appointment>>(
      `/appointments/${id}`
    );
    return data.data;
  },

  async book(payload: BookAppointmentPayload) {
    const { data } = await apiClient.post<ApiResponse<Appointment>>(
      "/appointments",
      payload
    );
    return data.data;
  },

  async cancel(id: string) {
    const { data } = await apiClient.patch<ApiResponse<Appointment>>(
      `/appointments/${id}/cancel`
    );
    return data.data;
  },

  async update(id: string, payload: Partial<BookAppointmentPayload & { status: string }>) {
    const { data } = await apiClient.patch<ApiResponse<Appointment>>(
      `/appointments/${id}`,
      payload
    );
    return data.data;
  },
};

export const doctorService = {
  async getAll(params?: PaginationParams & { department?: string; status?: string }) {
    const { data } = await apiClient.get<ApiResponse<PaginatedResponse<Doctor>>>(
      "/doctors",
      { params: { status: "active", ...params } }
    );
    return data.data;
  },

  async getById(id: string) {
    const { data } = await apiClient.get<ApiResponse<Doctor>>(`/doctors/${id}`);
    return data.data;
  },
};

export const followUpService = {
  async getAll(params?: PaginationParams & { completed?: boolean; appointment_id?: string }) {
    const { data } = await apiClient.get<ApiResponse<PaginatedResponse<FollowUp>>>(
      "/follow-ups",
      { params }
    );
    return data.data;
  },

  async getById(id: string) {
    const { data } = await apiClient.get<ApiResponse<FollowUp>>(`/follow-ups/${id}`);
    return data.data;
  },

  async create(payload: CreateFollowUpPayload) {
    const { data } = await apiClient.post<ApiResponse<FollowUp>>("/follow-ups", payload);
    return data.data;
  },

  async update(id: string, payload: Partial<CreateFollowUpPayload>) {
    const { data } = await apiClient.patch<ApiResponse<FollowUp>>(
      `/follow-ups/${id}`,
      payload
    );
    return data.data;
  },

  async delete(id: string) {
    await apiClient.delete(`/follow-ups/${id}`);
  },
};

export const notificationService = {
  async getAll(params?: PaginationParams & { unread_only?: boolean }) {
    const { data } = await apiClient.get<
      ApiResponse<PaginatedResponse<Notification>>
    >("/notifications", { params });
    return data.data;
  },

  async markAsRead(id: string) {
    const { data } = await apiClient.patch<ApiResponse<Notification>>(
      `/notifications/${id}/read`
    );
    return data.data;
  },

  async markAllRead() {
    const { data } = await apiClient.patch<ApiResponse<{ updated: number }>>(
      "/notifications/read-all"
    );
    return data.data;
  },

  async delete(id: string) {
    await apiClient.delete(`/notifications/${id}`);
  },
};
