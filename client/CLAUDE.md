# EMS Client — `CLAUDE.md`

React frontend for the Employee Management System. Boilerplate: landing page plus
stub Salaries and Insights sections. (The brief said "Clau.md" — this is it.)

**Stack:** Node 24 · Vite + React 19 + TypeScript (strict) · Radix Primitives ·
Tailwind v3 (custom palette) · react-router v7 · Recharts · AG Grid ·
Jest + React Testing Library · ESLint 9 (flat config, React Hooks) ·
`openapi-fetch`.

## Where things go (`src/`)

| Dir | Holds |
| --- | --- |
| `routes/<Name>/` | one folder per top-level route; page + its own `components/`. `routes/index.tsx` is the route table |
| `components/base/` | generic reusable UI (Button, Input, Card) — no feature logic; import via the barrel |
| `components/layout/` | app shell (nav + `<Outlet/>`) |
| `api/` | typed API client: `schema.ts` (generated), `client.ts` (openapi-fetch), hooks |
| `lib/` | small helpers (e.g. `cn`) |

Root: `index.html` (Vite entry → `src/main.tsx`), `vite.config.ts`,
`tailwind.config.js` + `postcss.config.js`, `jest.config.cjs`.

Add a route: create `routes/<Name>/`, export a page, register it in
`routes/index.tsx`, add a nav link in `components/layout/AppLayout.tsx`.

## Key setup notes

- **Tailwind** runs through Vite's native `postcss.config.js` — no build override.
  Config files are ESM (`export default`), palette in `tailwind.config.js`
  (`primary`/`accent`/`neutral` scales + `success`/`warning`/`danger`, radius
  `rounded-card`).
- **Tests are Jest** (per the brief, not Vitest): `babel-jest` + jsdom, config in
  `jest.config.cjs`, `babel-plugin-transform-import-meta` so `import.meta` works.
  Typecheck is separate (`tsc -b`).
- **API client**: `client.ts` wraps `openapi-fetch` for fully-typed calls
  (`api.GET('/health')`); base URL from `VITE_API_URL` (`.env`, default
  `http://localhost:3000`). `schema.ts` is committed; regenerate with
  `npm run generate:api` when the server spec changes. `ApiStatus.tsx` shows the
  wiring live on the landing page.

- **Lint** is ESLint 9 flat config (`eslint.config.js`, ESM): typescript-eslint
  + `eslint-plugin-react-hooks` + `eslint-plugin-react-refresh`. Covers
  `src/**/*.{ts,tsx}`; ignores `dist/`, `node_modules/`, and the generated
  `src/api/schema.ts`. Run `npm run lint` (or `lint:fix`).

## Scripts

`dev` (port 3001) · `build` (tsc -b + vite build → `dist/`) · `preview` ·
`test` · `typecheck` · `lint` / `lint:fix` · `generate:api`

## First run

```bash
nvm use && npm install && cp .env.example .env
npm run generate:api   # server must be present
npm run dev            # http://localhost:3001
```
