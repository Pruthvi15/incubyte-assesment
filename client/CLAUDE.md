# EMS Client — `CLAUDE.md`

React frontend for the Employee Management System: a landing page, the
**Salaries** employee-browser feature, and an Insights section.

**Stack:** Node 24 · Vite + React 19 + TypeScript (strict) · Radix Primitives ·
Tailwind v3 (custom palette) · react-router v7 · TanStack Query (server state) ·
Zod (validation) · Recharts · AG Grid Enterprise (Server-Side Row Model) ·
Jest + React Testing Library · ESLint 9 (flat config, React Hooks) ·
`openapi-fetch`.

## Folder structure (`src/`)

| Dir | Holds |
| --- | --- |
| `routes/<Name>/` | one folder per top-level route; page + its own `components/`, `queries`, `schema`. `routes/index.tsx` is the route table |
| `components/base/` | generic reusable UI primitives (Radix-based) — no feature logic; import via the barrel |
| `components/layout/` | app shell (nav + `<Outlet/>`) |
| `api/` | typed API client: `schema.ts` (generated), `client.ts` (openapi-fetch), `queryClient.ts`, `employees.ts` (shared enum constants), hooks |
| `lib/` | small helpers (e.g. `cn`) |

Root: `index.html` (Vite entry → `src/main.tsx`), `vite.config.ts`,
`tailwind.config.js` + `postcss.config.js`, `jest.config.cjs`.

**Add a route:** create `routes/<Name>/`, export a page, register it in
`routes/index.tsx`, add a nav link in `components/layout/AppLayout.tsx`.

## Key setup notes

- **API client**: `client.ts` wraps `openapi-fetch` for fully-typed calls
  (`api.GET('/health')`); base URL from `VITE_API_URL` (`.env`, default
  `http://localhost:3000`). `schema.ts` is committed; regenerate with
  `npm run generate:api` when the server spec changes.
- **Server state = TanStack Query.** One `QueryClient` (`api/queryClient.ts`)
  mounted in `main.tsx`; query/mutation hooks live next to the feature that uses
  them. New data fetching should go through TanStack Query.
- **AG Grid** uses the Enterprise build (Server-Side Row Model on Insights).
  Without a license key it works but shows an evaluation watermark; set
  `VITE_AG_GRID_LICENSE_KEY` in `.env` to remove it.
- **Tailwind** runs through Vite's native `postcss.config.js` (no build
  override). Config files are ESM; palette lives in `tailwind.config.js`.
- **Tests are Jest** (per the brief, not Vitest): `babel-jest` + jsdom, config in
  `jest.config.cjs`. Typecheck is separate (`tsc -b`).
- **Lint** is ESLint 9 flat config (`eslint.config.js`, ESM); ignores `dist/`,
  `node_modules/`, and the generated `src/api/schema.ts`.

## Scripts

`dev` (port 3001) · `build` (tsc -b + vite build → `dist/`) · `preview` ·
`test` · `typecheck` · `lint` / `lint:fix` · `generate:api`

## First run

```bash
nvm use && npm install && cp .env.example .env
npm run generate:api   # server must be present
npm run dev            # http://localhost:3001
```
