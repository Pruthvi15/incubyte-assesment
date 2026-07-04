import type { EmployeeRepository } from '../repositories/EmployeeRepository.js';
import { NotFoundError } from '../errors.js';
import type {
  Employee,
  EmployeeWithoutId,
  EmployeeList,
  Group,
  GroupKey,
  EmployeeFilters,
  ListEmployeesArgs,
} from '../domain/employee.js';

/**
 * Business-logic layer for employees. Holds no HTTP or Prisma concerns: it
 * enforces existence rules and shapes domain results, delegating persistence
 * to the repository.
 */
export class EmployeeService {
  constructor(private readonly employeeRepository: EmployeeRepository) {}

  create(data: EmployeeWithoutId): Promise<Employee> {
    return this.employeeRepository.create(data);
  }

  async update(employee: Employee): Promise<Employee> {
    await this.ensureExists(employee.userId);
    return this.employeeRepository.update(employee);
  }

  async delete(userId: string): Promise<void> {
    await this.ensureExists(userId);
    await this.employeeRepository.delete(userId);
  }

  async list(args: ListEmployeesArgs): Promise<EmployeeList> {
    const items = await this.employeeRepository.list(args);
    return { page: args.page, pageSize: args.pageSize, items };
  }

  analytics(groupKey: GroupKey, filters: EmployeeFilters): Promise<Group[]> {
    return this.employeeRepository.analytics(groupKey, filters);
  }

  private async ensureExists(userId: string): Promise<void> {
    const existing = await this.employeeRepository.findById(userId);
    if (!existing) {
      throw new NotFoundError(`Employee not found: ${userId}`);
    }
  }
}
