import openapiGlue from 'fastify-openapi-glue';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import type { FastifyInstance } from 'fastify';

import { ApiService } from '../api/ApiService.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SPEC_PATH = join(__dirname, '..', '..', 'openapi', 'openapi.yaml');

/**
 * Autoloaded route module.
 *
 * This is the "spec-first" half of the routing model: instead of declaring
 * routes by hand, we hand the OpenAPI spec + a serviceHandlers instance to
 * fastify-openapi-glue, which registers every path/operation from the spec and
 * validates requests against its schemas. `fastify.prisma` (from the prisma
 * plugin) is injected into ApiService so controllers get their dependencies.
 *
 * Additional hand-written route files can live alongside this one in
 * `src/routes/` and will be picked up automatically by @fastify/autoload.
 */
export default async function apiRoutes(fastify: FastifyInstance): Promise<void> {
  const serviceHandlers = new ApiService(fastify.prisma);

  await fastify.register(openapiGlue, {
    specification: SPEC_PATH,
    serviceHandlers,
  });
}
