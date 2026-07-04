import type { HealthService } from '../services/HealthService.js';
import type { Handler } from '../api/types.js';

/**
 * HTTP layer for health checks. Translates requests into service calls and
 * shapes the HTTP response. Method names here map to OpenAPI `operationId`s.
 *
 * Each method is typed as `Handler<'operationId'>`, so `request.body`,
 * `request.params`, `request.query` and `reply.send(...)` are automatically
 * typed from the OpenAPI spec — no manual generics.
 */
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  /** operationId: getHealth  →  GET /health */
  getHealth: Handler<'getHealth'> = async (_request, reply) => {
    const result = await this.healthService.check();
    // `reply.send` is typed to the spec's 200 response (HealthResponse).
    return reply.code(200).send(result);
  };
}
