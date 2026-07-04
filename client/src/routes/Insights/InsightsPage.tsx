import { Card } from '../../components/base';
import { SalaryBarChart } from './components/SalaryBarChart';
import { EmployeesGrid } from './components/EmployeesGrid';

/**
 * Insights section — slice and dice compensation data.
 * Charts via Recharts, tabular exploration via AG Grid. Boilerplate data.
 */
export function InsightsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">Insights</h1>
        <p className="text-sm text-neutral-500">
          How does the organization pay? Explore compensation trends.
        </p>
      </div>

      <Card title="Average salary by department" description="Recharts bar chart">
        <SalaryBarChart />
      </Card>

      <Card title="Employees" description="AG Grid — sortable & filterable">
        <EmployeesGrid />
      </Card>
    </div>
  );
}
