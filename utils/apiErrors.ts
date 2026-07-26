import { AxiosError } from "axios";
import type { ApiErrorResponse } from "@/types";

/** Structured API error for consistent UI handling */
export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;

  constructor(message: string, status = 400, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

/** Parse axios / network errors into a user-friendly message */
export function parseApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  // Network / timeout (no response)
  if (error instanceof AxiosError) {
    if (!error.response) {
      const msg = error.code === "ECONNABORTED"
        ? "Request timed out. Please try again."
        : "Network error. Check your connection.";
      return new ApiError(msg, 0);
    }

    const data = error.response.data as ApiErrorResponse | undefined;
    const message = data?.message ?? `Server error (${error.response.status})`;
    const fieldErrors: Record<string, string> = {};

    if (data?.errors) {
      for (const [key, msgs] of Object.entries(data.errors)) {
        fieldErrors[key] = msgs[0] ?? "Invalid";
      }
    }

    return new ApiError(message, error.response.status, fieldErrors);
  }

  if (error instanceof Error) return new ApiError(error.message);
  return new ApiError("Something went wrong. Please try again.");
}

/** Shorthand for toast / alert messages */
export function getApiErrorMessage(error: unknown): string {
  return parseApiError(error).message;
}

/** Extract field-level validation errors */
export function getFieldErrors(error: unknown): Record<string, string> {
  return parseApiError(error).fieldErrors;
}

/** True when error is auth-related (401) */
export function isAuthError(error: unknown): boolean {
  return parseApiError(error).status === 401;
}

/** True when device is offline */
export function isNetworkError(error: unknown): boolean {
  const parsed = parseApiError(error);
  return parsed.status === 0;
}
