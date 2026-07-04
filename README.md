# Employee Management System (EMS)

A monorepo for an HR **Employee Management System** — store & manage salary
details and (later) a help center. Built as an Incubyte assessment.

> **Status.** Scaffolding, tooling, architecture and the client ↔ server wiring
> are in place. The **Employee** API — CRUD, paginated/filterable listing and
> salary analytics — is implemented server-side (see
> [`server/CLAUDE.md`](server/CLAUDE.md)). The client UI for these is still to come.

## What it does (scope)

- HR can (eventually) create / modify / delete salaries per employee.
- Two HR areas: **Salaries** (manage) and **Insights** (slice & dice pay data).
- Search & filter across ~10K employees.

**Out of scope** (per requirements): auth, RBAC, audit logs, localization, rate
limiting / XSRF / XSS hardening. See [`requirements.txt`](requirements.txt).

## Repository layout

```
incubyte-assesment/
├── server/     # Fastify + OpenAPI + Prisma (SQLite) API — TypeScript, ESM
├── client/     # React (CRA) + Radix + Tailwind + Recharts + AG Grid — TypeScript
├── requirements.txt
└── README.md   # you are here
```

- **[`server/CLAUDE.md`](server/CLAUDE.md)** — API architecture, structure, scripts.
- **[`client/CLAUDE.md`](client/CLAUDE.md)** — frontend structure, scripts, palette.

## Tech stack at a glance

| | Server | Client |
| --- | --- | --- |
| Runtime | Node 24 (ESM) | Node 24 |
| Language | TypeScript (strict) | TypeScript (strict) |
| Core | Fastify 5 | React 19 (Vite) |
| API contract | OpenAPI 3 → `fastify-openapi-glue` | typed client via `openapi-fetch` |
| Docs | Swagger UI (`/docs`) | — |
| Routing | `@fastify/autoload` | `react-router-dom` v7 |
| Data | Prisma 6 + SQLite | Recharts + AG Grid |
| Styling | — | Tailwind v3 + Radix Primitives |
| Tests | Jest (ts-jest, ESM) | Jest (babel-jest) + React Testing Library |
| Lint | ESLint 9 + typescript-eslint | ESLint 9 + typescript-eslint + React Hooks |

## Prerequisites

- **Node 24** (both packages pin it via `.nvmrc`; dev machines on Node 25 work too).
- **npm** (comes with Node).

## Quick start

Open two terminals — one for the API, one for the web app.

### 1. API (`server/`)

```bash
cd server
nvm use                 # Node 24
npm install             # postinstall runs `prisma generate` + generates OpenAPI types
cp .env.example .env
npm run dev             # http://localhost:3000  (docs at /docs)
```

### 2. Web app (`client/`)

```bash
cd client
nvm use                 # Node 24
npm install
cp .env.example .env
npm run generate:api    # generate the typed API client from server/openapi/openapi.yaml
npm run dev             # http://localhost:3001
```

Open http://localhost:3001 — the landing page shows a live **API status** badge
that pings the server's `/health` endpoint through the typed client. Green = the
two are talking.

> Ports: API on **3000**, client on **3001** (set in `client/vite.config.ts`).
> The client reads the API base URL from `VITE_API_URL`. CORS is enabled on the
> server.

## How the contract flows (spec-first)

```
server/openapi/openapi.yaml          ← single source of truth
        │
        ├──▶ server: fastify-openapi-glue registers routes & validation
        │            + Swagger UI at /docs
        │            + openapi-typescript → typed handlers (request/reply)
        │
        └──▶ client: openapi-typescript → src/api/schema.ts
                     + openapi-fetch → fully-typed `api.GET('/health')`
```

Change an endpoint by editing the OpenAPI spec, then regenerate types:
`npm run generate:client` (server) and `npm run generate:api` (client).

## Common scripts

**Server** (`cd server`)

| Script | Purpose |
| --- | --- |
| `npm run dev` | Dev server with watch |
| `npm run build` / `npm start` | Compile to `dist/` / run compiled |
| `npm test` | Jest |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` / `lint:fix` | ESLint (flat config) |
| `npm run generate:client` | Regenerate OpenAPI types |
| `npm run prisma:generate` / `prisma:push` | Prisma client / push schema to SQLite |

**Client** (`cd client`)

| Script | Purpose |
| --- | --- |
| `npm run dev` | Vite dev server (port 3001) |
| `npm run build` | Type-check + production build → `dist/` |
| `npm run preview` | Serve the production build |
| `npm test` | Jest |
| `npm run typecheck` | `tsc -b` |
| `npm run lint` / `lint:fix` | ESLint (flat config, React Hooks rules) |
| `npm run generate:api` | Regenerate the typed API client from the server spec |

## Notable engineering decisions

- **Server is ESM** — `fastify-openapi-glue` / `openapi-fetch` are ESM-only.
- **Prisma pinned to v6** — v7 dropped the simple `url = env(...)` SQLite setup.
- **Typed handlers** — handler `request.body`/`params`/`query` and `reply.send`
  are derived from the OpenAPI spec; `ApiService implements ServiceHandlers`
  fails to compile if an operation is missing or mistyped.
- **Client on Vite** — Tailwind runs through Vite's native PostCSS (no build
  overrides). Tests use **Jest** (per the brief) via `babel-jest`, with
  `babel-plugin-transform-import-meta` so `import.meta.env` works under Jest.
