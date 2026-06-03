# PrepPortal

A full-stack campus placement preparation portal with aptitude practice, coding problems, interview prep, mock tests, study materials, leaderboard, and an admin panel.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/placement-portal run dev` — run the frontend (port 18441)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — JWT signing secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + wouter + TanStack Query + Tailwind CSS v4 + shadcn/ui + Recharts
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Auth: JWT (bcryptjs + jsonwebtoken), token stored in localStorage, injected via `setAuthTokenGetter`

## Where things live

- `lib/api-spec/openapi.yaml` — source-of-truth OpenAPI spec
- `lib/api-client-react/src/generated/` — generated Orval hooks and Zod schemas
- `artifacts/api-server/src/db/schema.ts` — Drizzle database schema
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/placement-portal/src/` — React frontend
  - `pages/` — all page components (Landing, Login, Register, Dashboard, Aptitude, Coding, Interview, MockTest, Materials, Leaderboard, Profile, Admin)
  - `hooks/useAuth.tsx` — auth context with login/logout
  - `components/Layout.tsx` — nav layout with dark mode

## Architecture decisions

- Contract-first: OpenAPI spec → Orval codegen → typed React hooks. Never call the API directly.
- JWT auth injected globally via `setAuthTokenGetter(() => localStorage.getItem("token"))` in App.tsx — no manual headers needed.
- Questions stored with `options` as a JSON string in DB; parsed automatically in the route handler.
- The `category` field on `test_results` is "mixed" for full mock tests that span categories.
- All hooks take params as direct first argument (not wrapped in `{ params: }`).

## Product

- **Landing page**: marketing page with features, stats, and CTAs
- **Auth**: register with college/branch/year details; login; JWT sessions
- **Dashboard**: score trend charts (AreaChart), radar chart by category, streak, leaderboard preview, recent activity
- **Aptitude**: filter by category (Quantitative/Logical/Verbal), difficulty, search; answer questions with explanation feedback
- **Coding**: browse coding MCQs; reveal answer + explanation on demand
- **Interview**: HR and Technical interview Q&A accordion style
- **Mock Test**: timed test configs (10–20 questions, 15–30 min); live timer; question grid navigation; result review
- **Materials**: notes, tips, cheatsheets, guides; filter by topic; full-text view
- **Leaderboard**: podium for top 3; full table with rank, points, tests, avg score
- **Profile**: view/edit college details, bio, LinkedIn/GitHub; full test history
- **Admin**: stats overview, add questions form, student roster

## Demo accounts

- Student: `student@portal.com` / `admin123`
- Admin: `admin@portal.com` / `admin123`

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Always run `pnpm --filter @workspace/api-spec run codegen` after changing `openapi.yaml`.
- Hook params go directly as first argument: `useListQuestions({ category, difficulty })`, NOT `useListQuestions({ params: { category } })`.
- Vite dev server is configured with `server.allowedHosts: true` for Replit proxy compatibility.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
