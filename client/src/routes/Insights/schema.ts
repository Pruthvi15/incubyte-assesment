import { z } from 'zod';
import { DEPARTMENTS, COUNTRIES, GROUP_KEYS } from '../../api/employees';

/**
 * Validation for the Insights toolbar. `groupBy` is required (the analytics API
 * needs a grouping dimension); the department/country filters are optional enum
 * members. The selects only offer valid values, but parsing here gives a typed,
 * trusted `InsightsControls` that drives both the charts and the grid.
 */
export const insightsControlsSchema = z.object({
  groupBy: z.enum(GROUP_KEYS),
  department: z.enum(DEPARTMENTS).optional(),
  country: z.enum(COUNTRIES).optional(),
});

export type InsightsControls = z.infer<typeof insightsControlsSchema>;

/** Just the department/country narrowing passed to the analytics/list APIs. */
export type AnalyticsFilters = Pick<InsightsControls, 'department' | 'country'>;

export const defaultInsightsControls: InsightsControls = { groupBy: 'department' };
