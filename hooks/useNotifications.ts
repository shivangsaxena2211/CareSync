import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constants";
import { notificationService } from "@/services";

const PER_PAGE = 20;

export function useNotifications(unreadOnly = false) {
  return useInfiniteQuery({
    queryKey: QUERY_KEYS.notifications.all({ unread_only: unreadOnly }),
    queryFn: ({ pageParam = 1 }) =>
      notificationService.getAll({
        page: pageParam,
        per_page: PER_PAGE,
        unread_only: unreadOnly,
      }),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.page < last.total_pages ? last.page + 1 : undefined,
  });
}

export function useMarkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationService.markAsRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
}

export function useMarkAllNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => notificationService.markAllRead(),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
}

export function useDeleteNotification() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationService.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
}

export function useUnreadCount() {
  const { data } = useNotifications(true);
  const total = data?.pages[0]?.total ?? 0;
  return total;
}
