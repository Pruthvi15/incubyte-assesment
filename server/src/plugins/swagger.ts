import fp from 'fastify-plugin';
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import type { FastifyInstance } from 'fastify';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OPENAPI_DIR = join(__dirname, '..', '..', 'openapi');

/**
 * Serves the authored OpenAPI document (the same one that drives the routes via
 * fastify-openapi-glue) and mounts Swagger UI at `/docs`.
 *
 * `mode: 'static'` reads the spec straight from `openapi/openapi.yaml`, so the
 * docs shown in the UI are exactly the source of truth that generates routes.
 */
export default fp(
  async (fastify: FastifyInstance) => {
    await fastify.register(fastifySwagger, {
      mode: 'static',
      specification: {
        path: join(OPENAPI_DIR, 'openapi.yaml'),
        baseDir: OPENAPI_DIR,
      },
    });

    await fastify.register(fastifySwaggerUi, {
      routePrefix: '/docs',
    });
  },
  { name: 'swagger' },
);
