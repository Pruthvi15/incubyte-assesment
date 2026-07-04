import fp from 'fastify-plugin';
import fastifyCors from '@fastify/cors';
import type { FastifyInstance } from 'fastify';

import { env } from '../config/env.js';

/**
 * Enables CORS so the React client (served from a different port in dev) can
 * call the API from the browser. `CORS_ORIGIN` can be a comma-separated list;
 * when unset it allows all origins (fine for local dev / this boilerplate).
 */
export default fp(
  async (fastify: FastifyInstance) => {
    const origins = env.corsOrigin;
    await fastify.register(fastifyCors, {
      origin: origins.length > 0 ? origins : true,
      methods: ['GET', 'HEAD', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    });
  },
  { name: 'cors' },
);
