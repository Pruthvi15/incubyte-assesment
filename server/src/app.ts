import Fastify, { type FastifyError, type FastifyInstance } from 'fastify';
import autoload from '@fastify/autoload';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import { env } from './config/env.js';
import { HttpError } from './errors.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

/**
 * Builds and configures a Fastify instance without starting to listen.
 *
 * Kept separate from `server.ts` so tests can build the app and use
 * `app.inject()` without opening a real socket.
 *
 * Load order matters:
 *   1. `plugins/`  — support plugins (prisma, swagger). Wrapped in
 *      fastify-plugin so their decorators are global.
 *   2. `routes/`   — route modules, including the openapi-glue registration,
 *      which depends on `fastify.prisma` from step 1.
 */
export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({
    logger: { level: env.logLevel },
    // OpenAPI schemas carry `example` annotations; teach Fastify's (strict) Ajv
    // to treat it as a known, no-op keyword instead of failing schema builds.
    ajv: {
      customOptions: {
        keywords: ['example'],
      },
    },
  });

  // Map domain HttpErrors (e.g. NotFoundError) to their status code; Fastify's
  // schema-validation errors already carry a 400. Everything else is a 500.
  app.setErrorHandler((error: FastifyError, _request, reply) => {
    if (error instanceof HttpError) {
      return reply
        .code(error.statusCode)
        .send({ statusCode: error.statusCode, error: error.name, message: error.message });
    }

    if (error.validation) {
      return reply
        .code(400)
        .send({ statusCode: 400, error: 'Bad Request', message: error.message });
    }

    app.log.error(error);
    return reply
      .code(error.statusCode ?? 500)
      .send({ statusCode: error.statusCode ?? 500, error: 'Internal Server Error', message: error.message });
  });

  await app.register(autoload, {
    dir: join(__dirname, 'plugins'),
  });

  await app.register(autoload, {
    dir: join(__dirname, 'routes'),
  });

  return app;
}
