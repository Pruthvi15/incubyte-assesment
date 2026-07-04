import { useEffect, useState } from 'react';
import { Select } from '../../../components/base';
import {
  COUNTRY_OPTIONS,
  DEPARTMENT_OPTIONS,
  GROUP_KEY_OPTIONS,
} from '../../../api/employees';
import { insightsControlsSchema, type InsightsControls } from '../schema';

/**
 * Insights toolbar: pick the grouping dimension and narrow by department /
 * country. Owns the raw select state, validates the combination with zod, and
 * emits the parsed `InsightsControls` — so the charts and grid only ever receive
 * a trusted grouping + filter set.
 */
export function InsightsToolbar({
  onChange,
}: {
  onChange: (controls: InsightsControls) => void;
}) {
  const [groupBy, setGroupBy] = useState<string>('department');
  const [department, setDepartment] = useState('');
  const [country, setCountry] = useState('');

  useEffect(() => {
    const result = insightsControlsSchema.safeParse({
      groupBy,
      department: department === '' ? undefined : department,
      country: country === '' ? undefined : country,
    });
    if (result.success) onChange(result.data);
  }, [groupBy, department, country, onChange]);

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
      <div className="w-full sm:w-44">
        <Select
          label="Group by"
          options={GROUP_KEY_OPTIONS}
          value={groupBy}
          onValueChange={setGroupBy}
        />
      </div>
      <div className="w-full sm:w-44">
        <Select
          label="Department"
          placeholder="All departments"
          clearLabel="All departments"
          options={DEPARTMENT_OPTIONS}
          value={department}
          onValueChange={setDepartment}
        />
      </div>
      <div className="w-full sm:w-40">
        <Select
          label="Country"
          placeholder="All countries"
          clearLabel="All countries"
          options={COUNTRY_OPTIONS}
          value={country}
          onValueChange={setCountry}
        />
      </div>
    </div>
  );
}
