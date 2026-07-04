import { useCallback, useState } from 'react';
import { Button, Card } from '../../components/base';
import { EmployeeFormDialog } from './components/EmployeeFormDialog';
import { EmployeeFilters } from './components/EmployeeFilters';
import { EmployeeList } from './components/EmployeeList';
import type { EmployeeFilters as EmployeeFiltersValue } from './schema';

/**
 * Salaries section — browse employees as an infinite-scrolling grid of cards,
 * search/filter them, and add new ones. Data is cached by TanStack Query and
 * invalidated whenever an employee is created.
 */
export function SalariesPage() {
  const [filters, setFilters] = useState<EmployeeFiltersValue>({});
  const [createOpen, setCreateOpen] = useState(false);

  // Stable identity so the filters' effect doesn't refire on every render.
  const handleFiltersChange = useCallback(
    (next: EmployeeFiltersValue) => setFilters(next),
    [],
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Salaries</h1>
          <p className="text-sm text-neutral-500">
            Search, filter and manage employee compensation.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>Add employee</Button>
        <EmployeeFormDialog open={createOpen} onOpenChange={setCreateOpen} />
      </div>

      <Card>
        <EmployeeFilters onChange={handleFiltersChange} />
      </Card>

      <EmployeeList filters={filters} />
    </div>
  );
}
