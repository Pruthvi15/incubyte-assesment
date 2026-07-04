import Fastify, { type FastifyInstance } from 'fastify';
import autoload from '@fastify/autoload';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import { env } from './config/env.js';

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
  });

  await app.register(autoload, {
    dir: join(__dirname, 'plugins'),
  });

  await app.register(autoload, {
    dir: join(__dirname, 'routes'),
  });

  return app;
}
