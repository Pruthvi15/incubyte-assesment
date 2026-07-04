import type { PrismaClient } from '@prisma/client';

import { HealthRepository } from '../repositories/HealthRepository.js';
import { HealthService } from '../services/HealthService.js';
import { HealthController } from '../controllers/HealthController.js';
import { EmployeeRepository } from '../repositories/EmployeeRepository.js';
import { EmployeeService } from '../services/EmployeeService.js';
import { EmployeeController } from '../controllers/EmployeeController.js';
import type { Handler, ServiceHandlers } from './types.js';

/**
 * The object handed to fastify-openapi-glue as `serviceHandlers`.
 *
 * Each property name matches an `operationId` in `openapi/openapi.yaml`.
 * openapi-glue looks up the handler for every route by operationId and calls
 * it with (request, reply). This class is the composition root: it builds each
 * feature's repository → service → controller chain (dependency injection) and
 * points each operationId at the matching controller method.
 *
 * `implements ServiceHandlers` makes TypeScript enforce that every operationId
 * in the spec has a correctly-typed handler here — miss one and it won't
 * compile. Controller methods are instance-bound arrows, so assigning the
 * reference keeps them bound however openapi-glue invokes them.
 */
export class ApiService implements ServiceHandlers {
  getHealth: Handler<'getHealth'>;

  createEmployee: Handler<'createEmployee'>;
  updateEmployee: Handler<'updateEmployee'>;
  deleteEmployee: Handler<'deleteEmployee'>;
  listEmployees: Handler<'listEmployees'>;
  getEmployeeAnalytics: Handler<'getEmployeeAnalytics'>;

  constructor(prisma: PrismaClient) {
    // --- Health feature wiring (DI) ---
    const healthRepository = new HealthRepository(prisma);
    const healthService = new HealthService(healthRepository);
    const healthController = new HealthController(healthService);
    this.getHealth = healthController.getHealth;

    // --- Employee feature wiring (DI) ---
    const employeeRepository = new EmployeeRepository(prisma);
    const employeeService = new EmployeeService(employeeRepository);
    const employeeController = new EmployeeController(employeeService);
    this.createEmployee = employeeController.createEmployee;
    this.updateEmployee = employeeController.updateEmployee;
    this.deleteEmployee = employeeController.deleteEmployee;
    this.listEmployees = employeeController.listEmployees;
    this.getEmployeeAnalytics = employeeController.getEmployeeAnalytics;

    // Future features get wired here the same way.
  }
}
