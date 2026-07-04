import { z } from 'zod';
import type { components } from '../../api/schema';

type Department = components['schemas']['Department'];
type Country = components['schemas']['Country'];

/**
 * Enum option lists, single-sourced for both the zod schemas and the `Select`
 * dropdowns. `satisfies` pins them to the OpenAPI-generated unions, so if the
 * server spec changes the enum, this file fails to compile until updated.
 */
export const DEPARTMENTS = [
  'finance',
  'engineering',
  'hr',
  'it',
  'marketing',
  'sales',
] as const satisfies readonly Department[];

export const COUNTRIES = [
  'india',
  'us',
  'canada',
  'singapore',
  'australia',
] as const satisfies readonly Country[];

const titleCase = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

export const DEPARTMENT_OPTIONS = DEPARTMENTS.map((value) => ({
  value,
  label: value === 'hr' || value === 'it' ? value.toUpperCase() : titleCase(value),
}));

export const COUNTRY_OPTIONS = COUNTRIES.map((value) => ({
  value,
  label: value === 'us' ? 'US' : titleCase(value),
}));

/** A required, trimmed free-text field (mirrors the spec's 1–255 char bounds). */
const requiredText = z
  .string()
  .trim()
  .min(1, 'Required')
  .max(255, 'Must be 255 characters or fewer');

/**
 * Validation for the create-employee form. Text inputs and the salary field
 * arrive as strings; `salary` is validated then coerced to a number so the
 * parsed output matches the API's `EmployeeWithoutId` (salary: number ≥ 0).
 */
export const employeeFormSchema = z.object({
  first_name: requiredText,
  last_name: requiredText,
  job_title: requiredText,
  department: z.enum(DEPARTMENTS, { message: 'Select a department' }),
  country: z.enum(COUNTRIES, { message: 'Select a country' }),
  salary: z
    .string()
    .trim()
    .min(1, 'Required')
    .refine((v) => !Number.isNaN(Number(v)), 'Enter a valid number')
    .transform(Number)
    .refine((v) => v >= 0, 'Must be zero or greater'),
});

/** Output shape after parsing — structurally equal to the API's create body. */
export type EmployeeFormPayload = z.output<typeof employeeFormSchema>;

/** Raw (pre-validation) form state: every field is editable as a string/enum. */
export interface EmployeeFormValues {
  first_name: string;
  last_name: string;
  job_title: string;
  department: Department | '';
  country: Country | '';
  salary: string;
}

export const emptyEmployeeForm: EmployeeFormValues = {
  first_name: '',
  last_name: '',
  job_title: '',
  department: '',
  country: '',
  salary: '',
};

/**
 * Validation for the search/filter controls. `search` is bounded to keep the
 * query param sane; `department`/`country` must be valid enum members (or absent
 * for "all").
 */
export const employeeFiltersSchema = z.object({
  search: z.string().trim().max(255, 'Must be 255 characters or fewer').optional(),
  department: z.enum(DEPARTMENTS).optional(),
  country: z.enum(COUNTRIES).optional(),
});

export type EmployeeFilters = z.infer<typeof employeeFiltersSchema>;
