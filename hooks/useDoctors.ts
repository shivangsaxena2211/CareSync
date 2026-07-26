import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constants";
import { doctorService } from "@/services";

const PER_PAGE = 10;

export function useDoctors(params?: { department?: string; search?: string }) {
  return useInfiniteQuery({
    queryKey: QUERY_KEYS.doctors.all(params),
    queryFn: ({ pageParam = 1 }) =>
      doctorService.getAll({ page: pageParam, per_page: PER_PAGE, department: params?.department }),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.page < last.total_pages ? last.page + 1 : undefined,
    select: (data) => {
      if (!params?.search) return data;
      const q = params.search.toLowerCase();
      return {
        ...data,
        pages: data.pages.map((page) => ({
          ...page,
          items: page.items.filter(
            (d) =>
              d.name.toLowerCase().includes(q) ||
              d.specialization.toLowerCase().includes(q) ||
              d.department.toLowerCase().includes(q)
          ),
        })),
      };
    },
  });
}

export function useDoctor(id: string) {
  return useQuery({
    queryKey: QUERY_KEYS.doctors.detail(id),
    queryFn: () => doctorService.getById(id),
    enabled: !!id,
  });
}
