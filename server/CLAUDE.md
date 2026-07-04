# EMS Server — `CLAUDE.md`

Fastify API for the Employee Management System, built on a spec-first
boilerplate (OpenAPI is the source of truth for routes, validation and docs).

**Stack:** Node 24 (ESM) · TypeScript (strict) · Fastify 5 · OpenAPI via
`fastify-openapi-glue` · Swagger UI · `@fastify/autoload` · Prisma 6 + SQLite ·
dotenv · Jest (ts-jest, ESM) · ESLint 9 (flat config, typescript-eslint).

## Architecture (MVC + OOP, spec-first)

Request flow — each layer is a class with one responsibility:

```
openapi/*.yaml                  source of truth for routes + docs (split by entity)
  → src/openapi/spec.ts          bundles the split spec into one document
  → routes/     (autoloaded)    registers openapi-glue
  → api/        ApiService       DI composition root: operationId → controller
  → controllers/                 HTTP (request → response)
  → services/                    business logic (no HTTP, no DB)
  → repositories/                data access (only layer touching Prisma)
  → Prisma → SQLite
```

- **Spec-first routing:** `fastify-openapi-glue` reads the spec and registers
  every operation, resolving each `operationId` to a method on `ApiService`
  (validation comes from the spec). `@fastify/autoload` loads `plugins/` then
  `routes/`. The spec is authored across per-entity files under `openapi/` and
  bundled in code, since the runtime consumers don't resolve cross-file `$ref`s.
- **Typed end to end:** `generate:client` emits `src/generated/api.ts`;
  `api/types.ts` derives Fastify route types keyed by `operationId`, and
  `ApiService implements ServiceHandlers` so a missing/mistyped operation won't
  compile. `postinstall` runs `prisma generate` + `generate:client`; re-run
  `generate:client` after editing the spec.

**Add a feature:** add an operation to the spec, create a
repository/service/controller trio, wire it in `api/ApiService.ts`.

## Folder structure (`src/`)

| Dir | Holds |
| --- | --- |
| `config/` | env parsing (`Env` class) |
| `plugins/` | autoloaded, `fastify-plugin`-wrapped support (prisma, cors, swagger) |
| `routes/` | autoloaded route modules (openapi-glue registration) |
| `openapi/` | `spec.ts` — bundles the entity-split spec into one document |
| `api/` | `ApiService` (serviceHandlers) + spec-derived handler `types.ts` |
| `controllers/` `services/` `repositories/` | the MVC layers above |
| `domain/` | domain type aliases (from the generated schemas) |
| `sdk/` | typed API client (`openapi-fetch`) for consumers |
| `generated/` | git-ignored, `generate:client` output |

Also: `openapi/` (entity-split spec), `prisma/schema.prisma`, and `test/`
(`test/unit/` — layers in isolation with mocks; `test/integration/` — the app
booted end-to-end via `app.inject`).

## Scripts

`dev` (watch) · `build` · `start` · `typecheck` · `lint` / `lint:fix` · `test`
(`test:unit` / `test:integration`) · `generate:client` · `prisma:generate` ·
`prisma:push` · `seed` (wipe + insert 10k employees; also `prisma db seed`)

## Env (`.env`, see `.env.example`)

`HOST` · `PORT` (3000) · `LOG_LEVEL` · `CORS_ORIGIN` (empty = allow all) ·
`DATABASE_URL` (`file:./dev.db`)

Runs at http://localhost:3000 — API `/health`, docs `/docs`.
