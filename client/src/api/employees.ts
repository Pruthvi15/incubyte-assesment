import type { components } from './schema';

/**
 * Shared employee domain constants — the enum values and their display labels,
 * single-sourced for every feature (Salaries form/filters, Insights toolbar).
 * `satisfies` pins each list to the OpenAPI-generated union, so a spec change to
 * an enum fails to compile here until updated.
 */

export type Department = components['schemas']['Department'];
export type Country = components['schemas']['Country'];
export type GroupKey = components['schemas']['GroupKey'];
export type Employee = components['schemas']['Employee'];
export type EmployeeWithoutId = components['schemas']['EmployeeWithoutId'];
export type EmployeeList = components['schemas']['EmployeeList'];
export type Group = components['schemas']['Group'];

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

export const GROUP_KEYS = ['department', 'country'] as const satisfies readonly GroupKey[];

const titleCase = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

/** Human label for an enum value (acronyms upper-cased). */
export function enumLabel(value: string): string {
  if (value === 'hr' || value === 'it' || value === 'us') return value.toUpperCase();
  return titleCase(value);
}

export interface Option {
  label: string;
  value: string;
}

export const DEPARTMENT_OPTIONS: Option[] = DEPARTMENTS.map((value) => ({
  value,
  label: enumLabel(value),
}));

export const COUNTRY_OPTIONS: Option[] = COUNTRIES.map((value) => ({
  value,
  label: enumLabel(value),
}));

export const GROUP_KEY_OPTIONS: Option[] = GROUP_KEYS.map((value) => ({
  value,
  label: enumLabel(value),
}));
