import { jest } from '@jest/globals';

import { EmployeeService } from '../../src/services/EmployeeService.js';
import type { EmployeeRepository } from '../../src/repositories/EmployeeRepository.js';
import { NotFoundError } from '../../src/errors.js';
import type { Employee, EmployeeWithoutId } from '../../src/domain/employee.js';

/**
 * Unit tests for the business-logic layer. The repository is a pure mock, so
 * these exercise EmployeeService in isolation — no HTTP, no Prisma, no DB —
 * asserting the existence rules and result shaping it owns, and that it
 * delegates persistence to the repository.
 */

type MockedRepo = {
  [K in keyof EmployeeRepository]: jest.Mock;
};

const makeRepo = (): MockedRepo => ({
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  findById: jest.fn(),
  list: jest.fn(),
  analytics: jest.fn(),
});

const employee = (overrides: Partial<Employee> = {}): Employee => ({
  userId: 'u1',
  first_name: 'Ada',
  last_name: 'Lovelace',
  department: 'engineering',
  country: 'india',
  salary: 100000,
  job_title: 'Staff Engineer',
  ...overrides,
});

describe('EmployeeService', () => {
  let repo: MockedRepo;
  let service: EmployeeService;

  beforeEach(() => {
    repo = makeRepo();
    service = new EmployeeService(repo as unknown as EmployeeRepository);
  });

  describe('create', () => {
    it('delegates to the repository and returns the created employee', async () => {
      const input: EmployeeWithoutId = employee();
      const created = employee();
      repo.create.mockResolvedValue(created);

      const result = await service.create(input);

      expect(repo.create).toHaveBeenCalledWith(input);
      expect(result).toBe(created);
    });
  });

  describe('update', () => {
    it('updates when the employee exists', async () => {
      const target = employee({ salary: 150000 });
      repo.findById.mockResolvedValue(employee());
      repo.update.mockResolvedValue(target);

      const result = await service.update(target);

      expect(repo.findById).toHaveBeenCalledWith('u1');
      expect(repo.update).toHaveBeenCalledWith(target);
      expect(result).toBe(target);
    });

    it('throws NotFoundError and does not update when the employee is missing', async () => {
      repo.findById.mockResolvedValue(null);

      await expect(service.update(employee())).rejects.toBeInstanceOf(NotFoundError);
      expect(repo.update).not.toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('deletes when the employee exists', async () => {
      repo.findById.mockResolvedValue(employee());

      await service.delete('u1');

      expect(repo.delete).toHaveBeenCalledWith('u1');
    });

    it('throws NotFoundError and does not delete when the employee is missing', async () => {
      repo.findById.mockResolvedValue(null);

      await expect(service.delete('nope')).rejects.toBeInstanceOf(NotFoundError);
      expect(repo.delete).not.toHaveBeenCalled();
    });
  });

  describe('list', () => {
    it('wraps the repository items with the echoed page and pageSize', async () => {
      const items = [employee({ userId: 'a' }), employee({ userId: 'b' })];
      repo.list.mockResolvedValue(items);

      const result = await service.list({ page: 2, pageSize: 10 });

      expect(repo.list).toHaveBeenCalledWith({ page: 2, pageSize: 10 });
      expect(result).toEqual({ page: 2, pageSize: 10, items });
    });
  });

  describe('analytics', () => {
    it('delegates to the repository with the group key and filters', async () => {
      const groups = [
        {
          groupKey: 'department' as const,
          group: 'engineering',
          avgSalary: 1,
          minSalary: 1,
          maxSalary: 1,
          totalSalary: 1,
        },
      ];
      repo.analytics.mockResolvedValue(groups);

      const result = await service.analytics('department', { country: 'india' });

      expect(repo.analytics).toHaveBeenCalledWith('department', { country: 'india' });
      expect(result).toBe(groups);
    });
  });
});
