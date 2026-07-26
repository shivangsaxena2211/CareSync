import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constants";
import { followUpService } from "@/services";
import type { CreateFollowUpPayload } from "@/types";

const PER_PAGE = 20;

export function useFollowUps(params?: { completed?: boolean }) {
  return useInfiniteQuery({
    queryKey: QUERY_KEYS.followUps.all(params),
    queryFn: ({ pageParam = 1 }) =>
      followUpService.getAll({ page: pageParam, per_page: PER_PAGE, ...params }),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.page < last.total_pages ? last.page + 1 : undefined,
  });
}

export function useCreateFollowUp() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateFollowUpPayload) => followUpService.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["follow-ups"] }),
  });
}

export function useUpdateFollowUp() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }: CreateFollowUpPayload & { id: string }) =>
      followUpService.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["follow-ups"] }),
  });
}

export function useDeleteFollowUp() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => followUpService.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["follow-ups"] }),
  });
}
