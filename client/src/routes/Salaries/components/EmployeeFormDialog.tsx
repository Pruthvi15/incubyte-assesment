import { useState } from 'react';
import { Button, Dialog, Input, Select } from '../../../components/base';
import type { components } from '../../../api/schema';
import { useCreateEmployee, useUpdateEmployee } from '../queries';
import {
  COUNTRY_OPTIONS,
  DEPARTMENT_OPTIONS,
  emptyEmployeeForm,
  employeeFormSchema,
  type EmployeeFormValues,
} from '../schema';

type Employee = components['schemas']['Employee'];

type FieldErrors = Partial<Record<keyof EmployeeFormValues, string>>;

export interface EmployeeFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** When provided, the dialog edits this employee; otherwise it creates one. */
  employee?: Employee;
}

/**
 * Create/edit employee dialog. The same form serves both flows: with an
 * `employee` it pre-fills and PUTs an update; without one it POSTs a new record.
 * The inner form is keyed by employee id so its state re-seeds whenever the
 * target changes.
 */
export function EmployeeFormDialog({
  open,
  onOpenChange,
  employee,
}: EmployeeFormDialogProps) {
  const isEdit = employee !== undefined;

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={isEdit ? 'Edit employee' : 'Add employee'}
      description={
        isEdit ? 'Update this employee record.' : 'Create a new employee record.'
      }
    >
      <EmployeeForm
        key={employee?.userId ?? 'create'}
        employee={employee}
        onSuccess={() => onOpenChange(false)}
        onCancel={() => onOpenChange(false)}
      />
    </Dialog>
  );
}

function toFormValues(employee: Employee): EmployeeFormValues {
  return {
    first_name: employee.first_name,
    last_name: employee.last_name,
    job_title: employee.job_title,
    department: employee.department,
    country: employee.country,
    salary: String(employee.salary),
  };
}

function EmployeeForm({
  employee,
  onSuccess,
  onCancel,
}: {
  employee?: Employee;
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const isEdit = employee !== undefined;
  const [values, setValues] = useState<EmployeeFormValues>(
    employee ? toFormValues(employee) : emptyEmployeeForm,
  );
  const [errors, setErrors] = useState<FieldErrors>({});

  const createEmployee = useCreateEmployee();
  const updateEmployee = useUpdateEmployee();
  const mutation = isEdit ? updateEmployee : createEmployee;

  const setField = <K extends keyof EmployeeFormValues>(
    key: K,
    value: EmployeeFormValues[K],
  ) => setValues((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    const result = employeeFormSchema.safeParse(values);
    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors;
      setErrors(
        Object.fromEntries(
          Object.entries(fieldErrors).map(([key, messages]) => [key, messages?.[0]]),
        ),
      );
      return;
    }

    setErrors({});

    if (employee) {
      updateEmployee.mutate(
        { userId: employee.userId, ...result.data },
        { onSuccess },
      );
    } else {
      createEmployee.mutate(result.data, { onSuccess });
    }
  };

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="First name"
          value={values.first_name}
          error={errors.first_name}
          onChange={(event) => setField('first_name', event.target.value)}
        />
        <Input
          label="Last name"
          value={values.last_name}
          error={errors.last_name}
          onChange={(event) => setField('last_name', event.target.value)}
        />
      </div>

      <Input
        label="Job title"
        value={values.job_title}
        error={errors.job_title}
        onChange={(event) => setField('job_title', event.target.value)}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          label="Department"
          placeholder="Select…"
          options={DEPARTMENT_OPTIONS}
          value={values.department}
          error={errors.department}
          onValueChange={(value) =>
            setField('department', value as EmployeeFormValues['department'])
          }
        />
        <Select
          label="Country"
          placeholder="Select…"
          options={COUNTRY_OPTIONS}
          value={values.country}
          error={errors.country}
          onValueChange={(value) =>
            setField('country', value as EmployeeFormValues['country'])
          }
        />
      </div>

      <Input
        label="Salary (USD)"
        type="number"
        min={0}
        step={1000}
        value={values.salary}
        error={errors.salary}
        onChange={(event) => setField('salary', event.target.value)}
      />

      {mutation.isError && (
        <p className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">
          Couldn't {isEdit ? 'update' : 'create'} the employee. Please try again.
        </p>
      )}

      <div className="mt-2 flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Saving…' : isEdit ? 'Save changes' : 'Save employee'}
        </Button>
      </div>
    </form>
  );
}
