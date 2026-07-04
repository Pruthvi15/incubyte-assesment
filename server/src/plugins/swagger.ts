import fp from 'fastify-plugin';
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import type { FastifyInstance } from 'fastify';

import { loadSpec } from '../openapi/spec.js';

/**
 * Serves the authored OpenAPI document (the same one that drives the routes via
 * fastify-openapi-glue) and mounts Swagger UI at `/docs`.
 *
 * The spec is split across per-entity files, so it's bundled into a single
 * document (`loadSpec`) and served in `mode: 'static'` — the docs shown in the
 * UI are exactly the source of truth that generates routes.
 */
export default fp(
  async (fastify: FastifyInstance) => {
    await fastify.register(fastifySwagger, {
      mode: 'static',
      specification: {
        document: await loadSpec(),
      },
    });

    await fastify.register(fastifySwaggerUi, {
      routePrefix: '/docs',
    });
  },
  { name: 'swagger' },
);
