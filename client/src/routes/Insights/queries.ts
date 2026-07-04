import { useQuery } from '@tanstack/react-query';
import { api } from '../../api/client';
import type { GroupKey, Group, EmployeeList } from '../../api/employees';
import type { AnalyticsFilters } from './schema';

/**
 * Query-options factories, so the same cached queries back both the charts
 * (`useQuery`) and the grid's server-side datasource (`queryClient.fetchQuery`).
 */

export function analyticsQueryOptions(groupBy: GroupKey, filters: AnalyticsFilters) {
  return {
    queryKey: ['analytics', groupBy, filters] as const,
    queryFn: async (): Promise<Group[]> => {
      const { data, error } = await api.GET('/employee/analytics', {
        params: {
          query: {
            groupKey: groupBy,
            department: filters.department,
            country: filters.country,
          },
        },
      });
      if (error || !data) throw new Error('Failed to load analytics');
      return data;
    },
  };
}

/** Charts hook: salary aggregates per group for the current controls. */
export function useAnalytics(groupBy: GroupKey, filters: AnalyticsFilters) {
  return useQuery(analyticsQueryOptions(groupBy, filters));
}

/**
 * People within one group (a page of them), used when the grid expands a group.
 * Narrows the list by the grouped dimension's value plus the toolbar filters.
 */
export function groupPeopleQueryOptions(
  groupBy: GroupKey,
  groupValue: string,
  filters: AnalyticsFilters,
  page: number,
  pageSize: number,
) {
  return {
    queryKey: ['group-people', groupBy, groupValue, filters, page, pageSize] as const,
    queryFn: async (): Promise<EmployeeList> => {
      const { data, error } = await api.GET('/employee/list', {
        params: {
          query: {
            page,
            pageSize,
            department: filters.department,
            country: filters.country,
            // The grouped dimension pins to this group's value.
            [groupBy]: groupValue,
          },
        },
      });
      if (error || !data) throw new Error('Failed to load group members');
      return data;
    },
  };
}
