import { Button } from '../../../components/base';
import type { components } from '../../../api/schema';

type Employee = components['schemas']['Employee'];

const salaryFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export interface EmployeeCardProps {
  employee: Employee;
  onEdit: (employee: Employee) => void;
  onDelete: (employee: Employee) => void;
}

/** A single employee rendered as a card in the infinite-scroll list. */
export function EmployeeCard({ employee, onEdit, onDelete }: EmployeeCardProps) {
  return (
    <div className="flex flex-col gap-3 rounded-card border border-neutral-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-neutral-900">
            {employee.first_name} {employee.last_name}
          </h3>
          <p className="truncate text-sm text-neutral-500">{employee.job_title}</p>
        </div>
        <span className="whitespace-nowrap rounded-full bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary-700">
          {salaryFormatter.format(employee.salary)}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        <Badge>{employee.department}</Badge>
        <Badge>{employee.country}</Badge>
      </div>
      <div className="mt-1 flex justify-end gap-2 border-t border-neutral-100 pt-3">
        <Button variant="ghost" size="sm" onClick={() => onEdit(employee)}>
          Edit
        </Button>
        <Button variant="ghost" size="sm" onClick={() => onDelete(employee)}>
          Delete
        </Button>
      </div>
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-md bg-neutral-100 px-2 py-0.5 text-xs font-medium capitalize text-neutral-600">
      {children}
    </span>
  );
}
