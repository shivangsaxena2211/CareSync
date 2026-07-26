/**
 * Client-side input sanitization before API submission.
 * Server performs its own validation — this is defense-in-depth.
 */

export function sanitizeInput(value: string, maxLength = 500): string {
  return value.trim().replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, "").slice(0, maxLength);
}

export function sanitizeEmail(email: string): string {
  return sanitizeInput(email, 120).toLowerCase();
}

export function sanitizePhone(phone: string): string {
  return phone.replace(/[^0-9+\-\s()]/g, "").trim().slice(0, 20);
}

export function sanitizeFormPayload<T extends Record<string, unknown>>(payload: T): T {
  const result = { ...payload };
  for (const key of Object.keys(result)) {
    const val = result[key];
    if (typeof val === "string") {
      (result as Record<string, unknown>)[key] = sanitizeInput(val);
    }
  }
  return result;
}
