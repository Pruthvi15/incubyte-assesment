# EMS Server — `CLAUDE.md`

Fastify API for the Employee Management System. **Boilerplate only** — wiring is
in place, no business entities/logic yet.

**Stack:** Node 24 (ESM) · TypeScript (strict) · Fastify 5 · OpenAPI via
`fastify-openapi-glue` · Swagger UI · `@fastify/autoload` · Prisma 6 + SQLite ·
dotenv · Jest (ts-jest, ESM) · ESLint 9 (flat config, typescript-eslint).

## Architecture (MVC + OOP, spec-first)

Request flow — each layer is a class with one responsibility:

```
openapi/openapi.yaml            source of truth for routes + docs
  → routes/     (autoloaded)    registers openapi-glue
  → api/        ApiService       DI composition root: operationId → controller
  → controllers/                 HTTP (request → response)
  → services/                    business logic (no HTTP, no DB)
  → repositories/                data access (only layer touching Prisma)
  → Prisma → SQLite
```

Add a feature: add an operation to the spec, create a
repository/service/controller trio, wire it in `api/ApiService.ts`.

## Where things go (`src/`)

| Dir | Holds |
| --- | --- |
| `config/` | env parsing (`Env` class) |
| `plugins/` | autoloaded, `fastify-plugin`-wrapped support (prisma, cors, swagger) |
| `routes/` | autoloaded route modules (openapi-glue registration lives here) |
| `api/` | `ApiService` (serviceHandlers) + spec-derived handler `types.ts` |
| `controllers/` `services/` `repositories/` | the MVC layers above |
| `sdk/` | typed API client (`openapi-fetch`) for consumers |
| `generated/` | git-ignored, `npm run generate:client` output |

Also: `openapi/openapi.yaml` (spec), `prisma/schema.prisma`, `test/`.

## Routing model (spec-first + autoload)

`fastify-openapi-glue` reads the spec and registers every operation, resolving
each `operationId` to a method on the `ApiService` instance (validation comes
from the spec). `@fastify/autoload` loads `plugins/` then `routes/`; hand-written
route files can be dropped into `routes/` and are picked up automatically.

## Typed handlers (from the spec)

`generate:client` emits `src/generated/api.ts` (an `operations` map);
`api/types.ts` turns it into Fastify route types keyed by `operationId`:

```ts
getHealth: Handler<'getHealth'> = async (request, reply) => {
  // request.body/params/query and reply.send(...) typed from the spec
  return reply.code(200).send(await this.healthService.check());
};
```

`ApiService implements ServiceHandlers` (a mapped type over every `operationId`),
so a missing or mistyped operation won't compile. `postinstall` runs
`prisma generate` + `generate:client` so a fresh clone builds; re-run
`generate:client` after editing the spec.

## Scripts

`dev` (watch) · `build` · `start` · `typecheck` · `lint` / `lint:fix` · `test` ·
`generate:client` · `prisma:generate` · `prisma:push`

Lint config lives in `eslint.config.js` (flat config, ESM). It covers `src/` and
`test/` (Jest globals), and ignores `dist/`, `node_modules/`, and the generated
`src/generated/` output.

## Env (`.env`, see `.env.example`)

`HOST` · `PORT` (3000) · `LOG_LEVEL` · `CORS_ORIGIN` (empty = allow all) ·
`DATABASE_URL` (`file:./dev.db`)

Runs at http://localhost:3000 — API `/health`, docs `/docs`.
