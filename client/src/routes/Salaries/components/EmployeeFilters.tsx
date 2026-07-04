import { useEffect, useState } from 'react';
import { Input, Select } from '../../../components/base';
import { useDebouncedValue } from '../../../lib/useDebouncedValue';
import {
  COUNTRY_OPTIONS,
  DEPARTMENT_OPTIONS,
  employeeFiltersSchema,
  type EmployeeFilters,
} from '../schema';

/**
 * Search + department/country filters. Owns the raw input state, debounces the
 * search text, validates the combination with zod, and emits the parsed
 * `EmployeeFilters` upward — so the list only ever receives valid query params.
 */
export function EmployeeFilters({
  onChange,
}: {
  onChange: (filters: EmployeeFilters) => void;
}) {
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [country, setCountry] = useState('');
  const [searchError, setSearchError] = useState<string>();

  const debouncedSearch = useDebouncedValue(search, 300);

  useEffect(() => {
    const result = employeeFiltersSchema.safeParse({
      search: debouncedSearch === '' ? undefined : debouncedSearch,
      department: department === '' ? undefined : department,
      country: country === '' ? undefined : country,
    });

    if (!result.success) {
      // Only the free-text search can realistically be invalid (the selects are
      // constrained to enum values); surface its message and skip the update.
      setSearchError(result.error.flatten().fieldErrors.search?.[0]);
      return;
    }

    setSearchError(undefined);
    onChange(result.data);
  }, [debouncedSearch, department, country, onChange]);

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
      <div className="flex-1">
        <Input
          label="Search"
          placeholder="Name or job title…"
          value={search}
          error={searchError}
          onChange={(event) => setSearch(event.target.value)}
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
