import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { api } from '../../api/client';
import type { components } from '../../api/schema';
import type { EmployeeFilters, EmployeeFormPayload } from './schema';

type EmployeeList = components['schemas']['EmployeeList'];
type Employee = components['schemas']['Employee'];

/** Page size for the infinite list. */
export const PAGE_SIZE = 20;

/**
 * Query-key factory for the employee cache. `all` is the invalidation root:
 * creating an employee invalidates it, refetching every filtered list.
 */
export const employeeKeys = {
  all: ['employees'] as const,
  lists: () => [...employeeKeys.all, 'list'] as const,
  list: (filters: EmployeeFilters) => [...employeeKeys.lists(), filters] as const,
};

/**
 * Infinitely-paginated employee list for the given filters. The API returns
 * `{ page, pageSize, items }` with no total, so a short final page (fewer items
 * than `PAGE_SIZE`) signals the end.
 */
export function useEmployeesInfinite(filters: EmployeeFilters) {
  return useInfiniteQuery({
    queryKey: employeeKeys.list(filters),
    initialPageParam: 1,
    queryFn: async ({ pageParam }): Promise<EmployeeList> => {
      const { data, error } = await api.GET('/employee/list', {
        params: {
          query: {
            page: pageParam,
            pageSize: PAGE_SIZE,
            search: filters.search,
            department: filters.department,
            country: filters.country,
          },
        },
      });
      if (error || !data) throw new Error('Failed to load employees');
      return data;
    },
    getNextPageParam: (lastPage) =>
      lastPage.items.length < PAGE_SIZE ? undefined : lastPage.page + 1,
  });
}

/**
 * Creates an employee and, on success, invalidates every cached employee list
 * so the new record shows up (and any active filters refetch).
 */
export function useCreateEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: EmployeeFormPayload): Promise<Employee> => {
      const { data, error } = await api.POST('/employee', { body: input });
      if (error || !data) throw new Error('Failed to create employee');
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.all });
    },
  });
}

/**
 * Replaces an existing employee (PUT takes the full record incl. `userId`) and
 * invalidates the list cache so the edited card reflects the change.
 */
export function useUpdateEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: Employee): Promise<Employee> => {
      const { data, error } = await api.PUT('/employee', { body: input });
      if (error || !data) throw new Error('Failed to update employee');
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.all });
    },
  });
}

/** Deletes an employee by `userId` and invalidates the list cache. */
export function useDeleteEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userId: string): Promise<void> => {
      const { error } = await api.DELETE('/employee/{id}', {
        params: { path: { id: userId } },
      });
      if (error) throw new Error('Failed to delete employee');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.all });
    },
  });
}
