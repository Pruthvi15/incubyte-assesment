import type { PrismaClient, Prisma, Employee as PrismaEmployee } from '@prisma/client';

import type {
  Employee,
  EmployeeWithoutId,
  Department,
  Country,
  Group,
  GroupKey,
  EmployeeFilters,
  ListEmployeesArgs,
} from '../domain/employee.js';

/**
 * Data-access layer for employees.
 *
 * The only class that talks to Prisma directly. Because the Prisma model field
 * names mirror the API contract exactly, DTOs pass straight through with no
 * mapping.
 */
export class EmployeeRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async create(data: EmployeeWithoutId): Promise<Employee> {
    const row = await this.prisma.employee.create({ data });
    return this.toDomain(row);
  }

  /** Replaces an existing employee. Rejects if `userId` does not exist. */
  async update(employee: Employee): Promise<Employee> {
    const { userId, ...data } = employee;
    const row = await this.prisma.employee.update({ where: { userId }, data });
    return this.toDomain(row);
  }

  async delete(userId: string): Promise<void> {
    await this.prisma.employee.delete({ where: { userId } });
  }

  async findById(userId: string): Promise<Employee | null> {
    const row = await this.prisma.employee.findUnique({ where: { userId } });
    return row ? this.toDomain(row) : null;
  }

  /** A page of employees matching the given search/filter criteria. */
  async list(args: ListEmployeesArgs): Promise<Employee[]> {
    const where = this.buildWhere(args);
    const rows = await this.prisma.employee.findMany({
      where,
      skip: (args.page - 1) * args.pageSize,
      take: args.pageSize,
      orderBy: { userId: 'asc' },
    });
    return rows.map((row) => this.toDomain(row));
  }

  /**
   * Salary aggregates for each distinct value of `groupKey`, narrowed by the
   * optional department/country filters.
   */
  async analytics(groupKey: GroupKey, filters: EmployeeFilters): Promise<Group[]> {
    const where = this.buildWhere(filters);
    const rows = await this.prisma.employee.groupBy({
      by: [groupKey],
      where,
      _avg: { salary: true },
      _min: { salary: true },
      _max: { salary: true },
      _sum: { salary: true },
    });

    return rows.map((row) => ({
      groupKey,
      group: row[groupKey],
      avgSalary: row._avg.salary ?? 0,
      minSalary: row._min.salary ?? 0,
      maxSalary: row._max.salary ?? 0,
      totalSalary: row._sum.salary ?? 0,
    }));
  }

  /** Shared WHERE builder for search + department/country filtering. */
  private buildWhere(
    args: EmployeeFilters & { search?: string },
  ): Prisma.EmployeeWhereInput {
    const where: Prisma.EmployeeWhereInput = {};

    if (args.department) {
      where.department = args.department;
    }
    if (args.country) {
      where.country = args.country;
    }
    if (args.search) {
      // SQLite's LIKE (used by `contains`) is case-insensitive for ASCII.
      where.OR = [
        { first_name: { contains: args.search } },
        { last_name: { contains: args.search } },
        { job_title: { contains: args.search } },
      ];
    }

    return where;
  }

  /**
   * Narrows a Prisma row (department/country typed as plain `string`, since
   * SQLite has no enum) to the domain `Employee` whose values are constrained
   * to the allowed unions. Sound because every write goes through OpenAPI
   * request validation, so persisted values are always valid enum members.
   */
  private toDomain(row: PrismaEmployee): Employee {
    return {
      ...row,
      department: row.department as Department,
      country: row.country as Country,
    };
  }
}
