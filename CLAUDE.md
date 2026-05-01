# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Front-end for **Moodoo**, a mood-tracking SaaS. Mobile-first PWA-style UI shipped inside a `max-w-md` container with dark mode enforced. Talks to the Go/Fiber backend in the sibling `moodo-backend/` directory (default `http://localhost:4000/api/v1`).

## Commands

```bash
npm run dev      # Next.js dev server on :3000
npm run build    # Production build
npm run start    # Run production build
npm run lint     # ESLint (eslint-config-next)
```

There is no test runner wired up — do not invent one.

`NEXT_PUBLIC_API_URL` overrides the backend URL ([lib/api.ts](lib/api.ts)).

## Stack

- **Next.js 16 App Router** + React 19 (strict TS, no `any`, alias `@/*` → repo root)
- **shadcn/ui** "new-york" style — components live in [components/ui/](components/ui/), generated via the shadcn CLI driven by [components.json](components.json)
- **Tailwind CSS v4** — config lives in [app/globals.css](app/globals.css) via `@theme` / CSS variables. There is **no `tailwind.config.js`** — don't create one
- TanStack React Query, Zustand, Zod, axios, recharts, lucide-react, next-themes

## Architecture — what's non-obvious

### Provider order is load-bearing

[app/layout.tsx](app/layout.tsx) wraps the tree in `ThemeProvider → AuthProvider → WorkspaceProvider`. `WorkspaceProvider` reads `useAuth()` and only fetches workspaces once a user is loaded ([context/WorkspaceContext.tsx](context/WorkspaceContext.tsx)). Don't reorder these or move workspace fetches above auth.

### Auth model

- Tokens (`accessToken`, `refreshToken`, `user`) live in `localStorage`, **not cookies**. SSR can't see them — auth-aware logic must run client-side ([lib/api.ts](lib/api.ts), [services/auth.ts](services/auth.ts)).
- The axios instance in [lib/api.ts](lib/api.ts) injects `Authorization: Bearer` and has a single-retry refresh interceptor that calls `/auth/refresh` on 401, then redirects to `/signin` on failure. The skip-list (`/auth/refresh|signin|signup|verify|logout`) exists to prevent refresh loops — extend it if you add another token-less endpoint.
- `AuthContext.login()` ([context/AuthContext.tsx](context/AuthContext.tsx)) attempts the regular sign-in first and falls back to `/auth/admin/signin` when the backend returns the "admin users must use /auth/admin/signin" message. `signUp` defaults to the admin endpoint (workspace creators).
- `isAdmin` is `!!user?.is_admin` — a **global** flag on the user record, not the workspace-specific `role` field on `WorkspaceResponse`. For workspace-scoped admin logic, prefer `currentWorkspace?.role === "admin"`.
- `RoleGuard` ([components/auth/RoleGuard.tsx](components/auth/RoleGuard.tsx)) is the canonical way to gate admin-only UI.

### Route groups

[app/](app/) uses Next route groups to separate flows without affecting URLs:
- `(auth)/` — signin, signup, otp, welcome, pending-invite
- `(onboarding)/` — hub-create, personal-info, invite, pricing, payment
- `dashboard/` — authenticated app: `page.tsx` (main check-in), `analytics/`, `team/`, `notifications/`, `settings/` (`page.tsx`, `edit/`, `workspace/`), `support/` (`page.tsx`, `[id]/`)

### Services layer

Every backend domain has a thin axios wrapper in [services/](services/) (`auth`, `mood`, `workspace`, `users`, `plans`, `subscriptions`, `resources`, `notifications`, `support`). Components/contexts call services — they should not call `api` directly. API/DTO types live in [types/api.ts](types/api.ts) and mirror the backend's response shape (`{ successfully, message, data }`). Notification-specific types (`Notification`, `NotificationType`, `NotificationMetadata`) live separately in [types/notification.ts](types/notification.ts).

### Post-check-in flow

After submitting a mood in `dashboard/page.tsx`, the check-in step transitions to `"actions"`. The shown card depends on mood polarity:
- **High energy (`y >= 5`)** → `PositiveActionCard` → can open `ShareResourceModal` (lets teammates share an uplifting resource link via `POST /resources`)
- **Low energy (`y < 5`)** → `NegativeActionCard` → can open `FindInspirationModal` (fetches `GET /resources` for the workspace and shows clickable resource cards)

Both modals live in [components/dashboard/PostCheckIn/](components/dashboard/PostCheckIn/).

### Mood color system

[lib/mood-constants.ts](lib/mood-constants.ts) implements bilinear interpolation across the pleasantness×energy plane between four corner colors. `getMoodColor(p, e)` is the single source of truth — used by [components/MoodFlower.tsx](components/MoodFlower.tsx) and [components/MoodChart.tsx](components/MoodChart.tsx). Don't hard-code mood colors elsewhere.

### Layout constraint

The root layout pins content to `max-w-md` and `bg-[#121214]` with dark mode forced (`defaultTheme="dark"`, `enableSystem={false}`). Treat the app as mobile-only; desktop is just a centered phone-width column. The `ThemeToggle` is intentionally hidden in the layout.

## Code Exploration: HARD RULE — Graphs First

**This project has TWO knowledge graphs and you MUST use them BEFORE any manual file search. Zero exceptions for "I think the graph won't help" — try first, fall back only after trying.**

- **graphify** — [graphify-out/](graphify-out/) directory + `graphify` CLI via Bash
- **code-review-graph** — `mcp__code-review-graph__*` MCP tools

### Forbidden by default for ANY exploration

`find`, `grep`, `rg`, `fd`, `ls`-to-discover, `Glob`, `Grep`, `Read`-to-discover-what-exists, Bash-piped searches. Allowed only when:

1. The user explicitly authorizes it ("just grep it", "use find", "skip the graph"), OR
2. Graph tools were ACTUALLY tried for this question and returned no useful signal, OR
3. You already have a known file path from the graph and just need to Read it.

**This applies to NON-CODE files too** — CSS, configs, JSON, docs, env files, anything in the repo. Do NOT pre-decide "the graph doesn't index CSS, so I'll just `find` it." That rationalization is the exact failure mode this rule prevents. Try the graph first; fall back only after it actually fails for this specific question.

### Default workflow for ANY exploration

In ONE message, fire BOTH in parallel:

- **graphify**: Read [graphify-out/GRAPH_REPORT.md](graphify-out/GRAPH_REPORT.md) (or `graphify-out/wiki/index.md` if it exists), OR run `graphify query "..."` / `graphify explain "..."` / `graphify path "A" "B"` via Bash
- **code-review-graph**: Call `mcp__code-review-graph__semantic_search_nodes` or `query_graph` with relevant keywords

### Discovering vs. Reading

- **Reading** a file at a known path → use Read directly. Fine.
- **Discovering** what files/symbols exist or where to look → graphs first, always.

### Tool reference (code-review-graph)

| Tool | Use when |
|------|----------|
| `detect_changes` | Reviewing code changes — gives risk-scored analysis |
| `get_review_context` | Need source snippets for review — token-efficient |
| `get_impact_radius` | Understanding blast radius of a change |
| `get_affected_flows` | Finding which execution paths are impacted |
| `query_graph` | Tracing callers, callees, imports, tests, dependencies |
| `semantic_search_nodes` | Finding functions/classes by name or keyword |
| `get_architecture_overview` | Understanding high-level codebase structure |
| `refactor_tool` | Planning renames, finding dead code |

### After modifying files

Run `graphify update .` to keep graphify current (AST-only, no API cost). The code-review-graph MCP auto-updates via hooks.
