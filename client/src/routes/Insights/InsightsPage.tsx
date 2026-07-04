import { useCallback, useState } from 'react';
import { Card } from '../../components/base';
import { InsightsToolbar } from './components/InsightsToolbar';
import { TotalSalaryBarChart } from './components/TotalSalaryBarChart';
import { SalaryStatsLineChart } from './components/SalaryStatsLineChart';
import { GroupedEmployeesGrid } from './components/GroupedEmployeesGrid';
import { useAnalytics } from './queries';
import { defaultInsightsControls, type InsightsControls } from './schema';

/**
 * Insights section — group compensation by department or country, narrow with
 * filters, and explore it. Charts (Recharts) summarize the aggregates; the grid
 * (AG Grid SSRM) lets you drill from a group into its people.
 */
export function InsightsPage() {
  const [controls, setControls] = useState<InsightsControls>(defaultInsightsControls);

  const handleControlsChange = useCallback(
    (next: InsightsControls) => setControls(next),
    [],
  );

  const filters = { department: controls.department, country: controls.country };
  const analytics = useAnalytics(controls.groupBy, filters);

  // Remount the grid when the grouping/filters change → fresh SSRM datasource.
  const gridKey = `${controls.groupBy}|${controls.department ?? ''}|${controls.country ?? ''}`;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">Insights</h1>
        <p className="text-sm text-neutral-500">
          How does the organization pay? Explore compensation trends.
        </p>
      </div>

      <Card>
        <InsightsToolbar onChange={handleControlsChange} />
      </Card>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card title="Total salary" description={`By ${controls.groupBy}`}>
          <ChartArea query={analytics}>
            {(groups) => <TotalSalaryBarChart groups={groups} />}
          </ChartArea>
        </Card>
        <Card title="Min · Avg · Max salary" description={`By ${controls.groupBy}`}>
          <ChartArea query={analytics}>
            {(groups) => <SalaryStatsLineChart groups={groups} />}
          </ChartArea>
        </Card>
      </div>

      <Card
        title="Employees by group"
        description="Expand a group to load its people (AG Grid server-side rows)."
      >
        <GroupedEmployeesGrid key={gridKey} groupBy={controls.groupBy} filters={filters} />
      </Card>
    </div>
  );
}

/** Shared loading/error/empty wrapper for the analytics-backed charts. */
function ChartArea({
  query,
  children,
}: {
  query: ReturnType<typeof useAnalytics>;
  children: (groups: NonNullable<ReturnType<typeof useAnalytics>['data']>) => React.ReactNode;
}) {
  if (query.isLoading) {
    return <div className="h-[300px] animate-pulse rounded-lg bg-neutral-100" />;
  }
  if (query.isError || !query.data) {
    return (
      <div className="flex h-[300px] items-center justify-center text-sm text-neutral-400">
        Couldn't load analytics.
      </div>
    );
  }
  if (query.data.length === 0) {
    return (
      <div className="flex h-[300px] items-center justify-center text-sm text-neutral-400">
        No data for these filters.
      </div>
    );
  }
  return <>{children(query.data)}</>;
}
