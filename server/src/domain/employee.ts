import type { components } from '../generated/api.js';

/**
 * Domain type aliases for the Employee feature, re-exported from the
 * OpenAPI-generated `components["schemas"]` so the whole feature (repository →
 * service → controller) speaks the exact same shapes as the API contract.
 * Regenerate with `npm run generate:client` after editing the spec.
 */
export type Employee = components['schemas']['Employee'];
export type EmployeeWithoutId = components['schemas']['EmployeeWithoutId'];
export type Department = components['schemas']['Department'];
export type Country = components['schemas']['Country'];
export type GroupKey = components['schemas']['GroupKey'];
export type Group = components['schemas']['Group'];
export type EmployeeList = components['schemas']['EmployeeList'];

/** Filters shared by the list and analytics queries. */
export interface EmployeeFilters {
  department?: Department;
  country?: Country;
}

/** Arguments for a paginated, filtered employee listing. */
export interface ListEmployeesArgs extends EmployeeFilters {
  page: number;
  pageSize: number;
  search?: string;
}
