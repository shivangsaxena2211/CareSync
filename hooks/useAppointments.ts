import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constants";
import { appointmentService } from "@/services";
import { notificationScheduler } from "@/services/notification.scheduler";
import type { BookAppointmentPayload } from "@/types";

const PER_PAGE = 10;

export function useAppointments(params?: { status?: string }) {
  return useInfiniteQuery({
    queryKey: QUERY_KEYS.appointments.all(params),
    queryFn: ({ pageParam = 1 }) =>
      appointmentService.getAll({ page: pageParam, per_page: PER_PAGE, ...params }),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.page < last.total_pages ? last.page + 1 : undefined,
  });
}

export function useAppointment(id: string) {
  return useQuery({
    queryKey: QUERY_KEYS.appointments.detail(id),
    queryFn: () => appointmentService.getById(id),
    enabled: !!id,
  });
}

export function useBookAppointment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: BookAppointmentPayload) => appointmentService.book(payload),
    onSuccess: async (appointment) => {
      // Schedule local push reminder 1 hour before appointment
      const doctorName = appointment.doctor?.name ?? "your doctor";
      await notificationScheduler.scheduleAppointmentReminder({
        appointmentId: appointment.id,
        doctorName,
        date: appointment.appointment_date,
        time: appointment.appointment_time,
      });
      qc.invalidateQueries({ queryKey: ["appointments"] });
      qc.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

export function useCancelAppointment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => appointmentService.cancel(id),
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: ["appointments"] });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.appointments.detail(id) });
      qc.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}
