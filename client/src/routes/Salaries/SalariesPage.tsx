import { Button, Card, Input } from '../../components/base';

/**
 * Salaries section — where HR creates/modifies/deletes salary records.
 * Boilerplate stub: no real data or business logic yet.
 */
export function SalariesPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Salaries</h1>
          <p className="text-sm text-neutral-500">
            Search, filter and manage employee compensation.
          </p>
        </div>
        <Button>Add salary</Button>
      </div>

      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Input label="Search employees" placeholder="Name, ID, department…" />
          </div>
          <Button variant="secondary">Filter</Button>
        </div>
        <p className="mt-6 text-sm text-neutral-400">
          A searchable, filterable salary table will live here.
        </p>
      </Card>
    </div>
  );
}
