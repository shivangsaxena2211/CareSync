import type { AppointmentStatus } from "@/types";

export function formatDate(dateString: string): string {
  const date = new Date(dateString + (dateString.includes("T") ? "" : "T00:00:00"));
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatTime(timeString: string): string {
  const [hours, minutes] = timeString.split(":");
  const date = new Date();
  date.setHours(parseInt(hours, 10), parseInt(minutes, 10));
  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export function formatDateTime(date: string, time: string): string {
  return `${formatDate(date)} at ${formatTime(time)}`;
}

export function formatRelativeDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffDays = Math.ceil(
    (date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Tomorrow";
  if (diffDays === -1) return "Yesterday";
  if (diffDays > 0 && diffDays <= 7) return `In ${diffDays} days`;
  return formatDate(dateString);
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

const STATUS_CONFIG: Record<
  AppointmentStatus,
  { label: string; color: string; bg: string }
> = {
  scheduled: { label: "Scheduled", color: "#2563EB", bg: "#DBEAFE" },
  confirmed: { label: "Confirmed", color: "#0D9488", bg: "#CCFBF1" },
  completed: { label: "Completed", color: "#059669", bg: "#D1FAE5" },
  cancelled: { label: "Cancelled", color: "#DC2626", bg: "#FEE2E2" },
};

export function getStatusConfig(status: AppointmentStatus) {
  return STATUS_CONFIG[status] ?? STATUS_CONFIG.scheduled;
}

export function capitalizeDay(day: string): string {
  return day.charAt(0).toUpperCase() + day.slice(1);
}

export function isUpcomingAppointment(date: string, status: string): boolean {
  if (status === "cancelled" || status === "completed") return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const apptDate = new Date(date + "T00:00:00");
  return apptDate >= today;
}

export function filterTimeSlotsByAvailability(
  slots: readonly string[],
  availableTime: { start: string; end: string }
): string[] {
  const start = availableTime.start;
  const end = availableTime.end;
  return slots.filter((slot) => slot >= start && slot < end);
}

export function getDayOfWeek(dateStr: string): string {
  const days = [
    "sunday", "monday", "tuesday", "wednesday",
    "thursday", "friday", "saturday",
  ];
  const d = new Date(dateStr + "T00:00:00");
  return days[d.getDay()];
}
