import axios, {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
} from "axios";
import { API_BASE_URL } from "@/constants";
import { storageService } from "./storage.service";
import { authEvents } from "./auth.events";
import { parseApiError } from "@/utils/apiErrors";
import type { ApiErrorResponse } from "@/types";

const AUTH_SKIP_PATHS = ["/auth/login", "/auth/register", "/auth/refresh", "/auth/forgot-password", "/auth/reset-password"];

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

/** Attach JWT access token to every request */
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await storageService.getAccessToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(parseApiError(error))
);

/**
 * Response interceptor — auto-refresh JWT on 401, then retry once.
 * Emits authEvents.emitExpired() if refresh fails.
 */
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorResponse>) => {
    const originalRequest = error.config;
    const isAuthRoute = AUTH_SKIP_PATHS.some((p) => originalRequest?.url?.includes(p));

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !isAuthRoute &&
      !(originalRequest as InternalAxiosRequestConfig & { _retry?: boolean })._retry
    ) {
      (originalRequest as InternalAxiosRequestConfig & { _retry?: boolean })._retry = true;

      try {
        const refreshToken = await storageService.getRefreshToken();
        if (!refreshToken) throw new Error("No refresh token");

        const { data } = await axios.post(`${API_BASE_URL}/auth/refresh`, {
          refresh_token: refreshToken,
        });

        await storageService.setTokens(
          data.data.access_token,
          data.data.refresh_token
        );

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${data.data.access_token}`;
        }

        return apiClient(originalRequest);
      } catch {
        await storageService.clearAuth();
        authEvents.emitExpired();
        return Promise.reject(parseApiError(error));
      }
    }

    return Promise.reject(parseApiError(error));
  }
);

export { apiClient };
export default apiClient;
