import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().min(1, "Email is required").email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z
  .object({
    patient_id: z.string().min(1, "Patient ID is required"),
    full_name: z.string().min(2, "Full name is required"),
    age: z.coerce.number().min(1, "Invalid age").max(150, "Invalid age"),
    gender: z.enum(["male", "female", "other"], {
      required_error: "Select gender",
    }),
    phone: z
      .string()
      .min(10, "Phone must be at least 10 digits")
      .regex(/^[0-9+\-\s()]+$/, "Invalid phone number"),
    email: z.string().email("Enter a valid email"),
    password: z
      .string()
      .min(8, "At least 8 characters")
      .regex(/[A-Z]/, "Must contain uppercase")
      .regex(/[0-9]/, "Must contain a number"),
    confirm_password: z.string(),
    blood_group: z.string().optional(),
    address: z.string().optional(),
    emergency_contact: z.string().optional(),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().email("Enter a valid email"),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, "Reset token is required"),
    password: z
      .string()
      .min(8, "At least 8 characters")
      .regex(/[A-Z]/, "Must contain uppercase")
      .regex(/[0-9]/, "Must contain a number"),
    confirm_password: z.string(),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

export const bookAppointmentSchema = z.object({
  doctor_id: z.string().min(1, "Select a doctor"),
  department: z.string().min(1, "Department is required"),
  appointment_date: z.string().min(1, "Select a date"),
  appointment_time: z.string().min(1, "Select a time"),
  reason: z.string().max(500, "Max 500 characters").optional(),
});

export const profileSchema = z.object({
  full_name: z.string().min(2, "Name is required"),
  age: z.coerce.number().min(1).max(150),
  gender: z.enum(["male", "female", "other"]),
  phone: z.string().min(10, "Invalid phone"),
  email: z.string().email("Invalid email"),
  blood_group: z.string().optional(),
  address: z.string().optional(),
  emergency_contact: z.string().optional(),
});

export const followUpSchema = z.object({
  appointment_id: z.string().min(1, "Select an appointment"),
  next_visit: z.string().min(1, "Select next visit date"),
  notes: z.string().max(500).optional(),
  completed: z.boolean().optional(),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
export type BookAppointmentFormData = z.infer<typeof bookAppointmentSchema>;
export type ProfileFormData = z.infer<typeof profileSchema>;
export type FollowUpFormData = z.infer<typeof followUpSchema>;
