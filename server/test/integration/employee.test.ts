import { execSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import type { FastifyInstance } from 'fastify';

import { buildApp } from '../../src/app.js';

// Point Prisma at an isolated, throwaway database so these tests never touch
// the dev database. The prisma plugin reads process.env.DATABASE_URL when it
// constructs the client — which happens inside buildApp() in beforeAll, i.e.
// after this assignment. (dotenv won't override an already-set variable.)
const TEST_DB_URL = 'file:./test.db';
process.env.DATABASE_URL = TEST_DB_URL;

interface EmployeeInput {
  first_name: string;
  last_name: string;
  department: string;
  country: string;
  salary: number;
  job_title: string;
}

const sample = (overrides: Partial<EmployeeInput> = {}): EmployeeInput => ({
  first_name: 'Ada',
  last_name: 'Lovelace',
  department: 'engineering',
  country: 'india',
  salary: 100000,
  job_title: 'Staff Engineer',
  ...overrides,
});

describe('Employee API', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    // Create the schema in the throwaway test database.
    execSync('npx prisma db push --skip-generate --accept-data-loss', {
      env: { ...process.env, DATABASE_URL: TEST_DB_URL },
      stdio: 'ignore',
    });

    app = await buildApp();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
    rmSync('prisma/test.db', { force: true });
    rmSync('prisma/test.db-journal', { force: true });
  });

  beforeEach(async () => {
    // Isolate every test with a clean table.
    await app.prisma.employee.deleteMany();
  });

  const create = (body: EmployeeInput) =>
    app.inject({ method: 'POST', url: '/employee', payload: body });

  describe('POST /employee', () => {
    it('creates an employee and returns it with a generated userId', async () => {
      const response = await create(sample());

      expect(response.statusCode).toBe(201);
      const body = response.json();
      expect(typeof body.userId).toBe('string');
      expect(body.userId.length).toBeGreaterThan(0);
      expect(body).toMatchObject(sample());
    });

    it('rejects a missing required field with 400', async () => {
      const { salary: _omit, ...withoutSalary } = sample();
      const response = await app.inject({
        method: 'POST',
        url: '/employee',
        payload: withoutSalary,
      });
      expect(response.statusCode).toBe(400);
    });

    it('rejects an invalid enum value with 400', async () => {
      const response = await create(sample({ department: 'legal' }));
      expect(response.statusCode).toBe(400);
    });

    it('rejects a negative salary with 400', async () => {
      const response = await create(sample({ salary: -1 }));
      expect(response.statusCode).toBe(400);
    });
  });

  describe('PUT /employee', () => {
    it('updates an existing employee', async () => {
      const { userId } = (await create(sample())).json();

      const response = await app.inject({
        method: 'PUT',
        url: '/employee',
        payload: { userId, ...sample({ salary: 150000, job_title: 'Principal Engineer' }) },
      });

      expect(response.statusCode).toBe(200);
      const body = response.json();
      expect(body.userId).toBe(userId);
      expect(body.salary).toBe(150000);
      expect(body.job_title).toBe('Principal Engineer');
    });

    it('returns 404 when updating a non-existent employee', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/employee',
        payload: { userId: 'does-not-exist', ...sample() },
      });
      expect(response.statusCode).toBe(404);
    });
  });

  describe('DELETE /employee/:id', () => {
    it('deletes an existing employee and returns 204', async () => {
      const { userId } = (await create(sample())).json();

      const response = await app.inject({ method: 'DELETE', url: `/employee/${userId}` });
      expect(response.statusCode).toBe(204);

      const list = await app.inject({ method: 'GET', url: '/employee/list' });
      expect(list.json().items).toHaveLength(0);
    });

    it('returns 404 when deleting a non-existent employee', async () => {
      const response = await app.inject({ method: 'DELETE', url: '/employee/nope' });
      expect(response.statusCode).toBe(404);
    });
  });

  describe('GET /employee/list', () => {
    beforeEach(async () => {
      await create(sample({ first_name: 'Ada', department: 'engineering', country: 'india' }));
      await create(sample({ first_name: 'Grace', department: 'finance', country: 'us' }));
      await create(sample({ first_name: 'Katherine', department: 'engineering', country: 'us' }));
    });

    it('returns a page with echoed page/pageSize and items', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/employee/list?page=1&pageSize=2',
      });
      expect(response.statusCode).toBe(200);
      const body = response.json();
      expect(body.page).toBe(1);
      expect(body.pageSize).toBe(2);
      expect(body.items).toHaveLength(2);
    });

    it('applies department and country filters', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/employee/list?department=engineering&country=us',
      });
      const body = response.json();
      expect(body.items).toHaveLength(1);
      expect(body.items[0].first_name).toBe('Katherine');
    });

    it('applies a free-text search across name and job title', async () => {
      const response = await app.inject({ method: 'GET', url: '/employee/list?search=grace' });
      const body = response.json();
      expect(body.items).toHaveLength(1);
      expect(body.items[0].first_name).toBe('Grace');
    });
  });

  describe('GET /employee/analytics', () => {
    beforeEach(async () => {
      await create(sample({ department: 'engineering', country: 'india', salary: 100000 }));
      await create(sample({ department: 'engineering', country: 'us', salary: 200000 }));
      await create(sample({ department: 'finance', country: 'india', salary: 90000 }));
    });

    it('groups salary stats by department', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/employee/analytics?groupKey=department',
      });
      expect(response.statusCode).toBe(200);
      const groups = response.json();

      const engineering = groups.find((g: { group: string }) => g.group === 'engineering');
      expect(engineering).toMatchObject({
        groupKey: 'department',
        group: 'engineering',
        avgSalary: 150000,
        minSalary: 100000,
        maxSalary: 200000,
        totalSalary: 300000,
      });
    });

    it('narrows the aggregation with a country filter', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/employee/analytics?groupKey=department&country=india',
      });
      const groups = response.json();

      const engineering = groups.find((g: { group: string }) => g.group === 'engineering');
      expect(engineering.totalSalary).toBe(100000);
      expect(engineering.avgSalary).toBe(100000);
    });

    it('requires the groupKey query param (400 when missing)', async () => {
      const response = await app.inject({ method: 'GET', url: '/employee/analytics' });
      expect(response.statusCode).toBe(400);
    });
  });
});
