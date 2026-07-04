import type { FastifyInstance } from 'fastify';
import { buildApp } from '../../src/app.js';

describe('GET /health', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await buildApp();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns 200 with a status payload', async () => {
    const response = await app.inject({ method: 'GET', url: '/health' });

    expect(response.statusCode).toBe(200);

    const body = response.json();
    expect(body.status).toBe('ok');
    expect(typeof body.uptime).toBe('number');
    expect(['connected', 'disconnected']).toContain(body.database);
  });

  it('exposes the Swagger UI at /docs', async () => {
    const response = await app.inject({ method: 'GET', url: '/docs' });
    // Swagger UI redirects /docs -> /docs/ (or serves the index directly).
    expect([200, 302]).toContain(response.statusCode);
  });
});
