import type { EmployeeService } from '../services/EmployeeService.js';
import type { Handler } from '../api/types.js';

/**
 * HTTP layer for the employee feature. Translates requests into service calls
 * and shapes the HTTP response. Method names map to OpenAPI `operationId`s and
 * are typed as `Handler<'operationId'>`, so `request.body`/`params`/`query` and
 * `reply.send(...)` are derived from the spec.
 *
 * Methods are instance-bound arrows so the reference stays bound however
 * openapi-glue invokes it.
 */
export class EmployeeController {
  constructor(private readonly employeeService: EmployeeService) {}

  /** operationId: createEmployee  →  POST /employee */
  createEmployee: Handler<'createEmployee'> = async (request, reply) => {
    const created = await this.employeeService.create(request.body);
    return reply.code(201).send(created);
  };

  /** operationId: updateEmployee  →  PUT /employee */
  updateEmployee: Handler<'updateEmployee'> = async (request, reply) => {
    const updated = await this.employeeService.update(request.body);
    return reply.code(200).send(updated);
  };

  /** operationId: deleteEmployee  →  DELETE /employee/:id */
  deleteEmployee: Handler<'deleteEmployee'> = async (request, reply) => {
    await this.employeeService.delete(request.params.id);
    return reply.code(204).send();
  };

  /** operationId: listEmployees  →  GET /employee/list */
  listEmployees: Handler<'listEmployees'> = async (request, reply) => {
    const { page, pageSize, search, department, country } = request.query;
    const result = await this.employeeService.list({
      // Schema defaults are applied by Fastify, but coalesce defensively.
      page: page ?? 1,
      pageSize: pageSize ?? 20,
      search,
      department,
      country,
    });
    return reply.code(200).send(result);
  };

  /** operationId: getEmployeeAnalytics  →  GET /employee/analytics */
  getEmployeeAnalytics: Handler<'getEmployeeAnalytics'> = async (request, reply) => {
    const { groupKey, department, country } = request.query;
    const groups = await this.employeeService.analytics(groupKey, {
      department,
      country,
    });
    return reply.code(200).send(groups);
  };
}
