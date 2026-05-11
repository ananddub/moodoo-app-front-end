# Moodoo Front-End — Agent Guide

<!-- AGENTS.md for /var/home/das/Documents/moodoo/moodoo-app-front-end -->

## Project Overview

Moodoo is a mood-tracking SaaS front-end built as a mobile-first PWA. It is designed around a single centered phone-width column on desktop (`max-w-md`). The entire UI is dark-mode only.

- **Framework**: Next.js 16 (App Router) + React 19
- **Styling**: Tailwind CSS v4 (CSS-only config, no `tailwind.config.js`)
- **UI Kit**: shadcn/ui "new-york" style
- **State**: Zustand (local), React Context (auth/workspace), TanStack React Query (server state)
- **Backend**: Go/Fiber API at `http://localhost:4000/api/v1` (sibling `moodo-backend/` directory)
- **Package Manager**: pnpm (single-package workspace)

---

## Build & Dev Commands

```bash
pnpm dev      # Next.js dev server ( Turbopack )
pnpm build    # Production build
pnpm start    # Start production server
pnpm lint     # ESLint (eslint-config-next)
```

No test runner is wired up — do not invent one.

---

## Code Exploration: HARD RULE — Graphs First

**This project has TWO knowledge graphs and you MUST use them BEFORE any manual file search. Zero exceptions for "I think the graph won't help" — try first, fall back only after trying.**

- **graphify** — `graphify-out/` directory + `graphify` CLI via Bash
- **code-review-graph** — `mcp__code-review-graph__*` MCP tools

### Forbidden by default for ANY exploration

`find`, `grep`, `rg`, `fd`, `ls`-to-discover, `Glob`, `Grep`, `Read`-to-discover-what-exists, Bash-piped searches. Allowed only when:

1. The user explicitly authorizes it ("just grep it", "use find", "skip the graph"), OR
2. Graph tools were ACTUALLY tried for this question and returned no useful signal, OR
3. You already have a known file path from the graph and just need to Read it.

**This applies to NON-CODE files too** — CSS, configs, JSON, docs, env files, anything in the repo. Do NOT pre-decide "the graph doesn't index CSS, so I'll just `find` it." That rationalization is the exact failure mode this rule prevents. Try the graph first; fall back only after it actually fails for this specific question.

### Default workflow for ANY exploration

In ONE message, fire BOTH in parallel:

- **graphify**: Read `graphify-out/GRAPH_REPORT.md` (or `graphify-out/wiki/index.md` if it exists), OR run `graphify query "..."` / `graphify explain "..."` / `graphify path "A" "B"` via Bash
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

---

## Project Structure

```
app/               # Next.js App Router pages
  (auth)/          # Auth routes: signin, signup, verify, forgot-password
  (onboarding)/    # Onboarding + payment: onboarding, payment
  dashboard/       # Main dashboard + sub-pages: profile, team, analytics, support, notifications, pricing
  layout.tsx       # Root layout with provider hierarchy
  globals.css      # Tailwind v4 CSS-only theme config
  page.tsx         # Landing/splash page
components/        # React components
  auth/            # Auth form components
  dashboard/       # Dashboard widgets (PaymentHistory, UserManagement, etc.)
  mood/            # Mood-related UI (MoodFlower, MoodChart, etc.)
  notifications/   # Notification list/item components
  profile/         # Profile page sections
  ui/              # shadcn/ui primitive components
context/           # React Context providers
  AuthContext.tsx
  WorkspaceContext.tsx
lib/               # Utilities & config
  api.ts           # Axios instance with auth interceptors
  feature-flags.ts # Compile-time feature flags
  mood-constants.ts# Mood color interpolation & descriptions
  mood-mapping.ts  # Mood value mapping utilities
  utils.ts         # cn() and helpers
services/          # API service wrappers (one per domain)
  auth.ts, mood.ts, workspace.ts, users.ts, plans.ts,
  subscriptions.ts, resources.ts, notifications.ts, support.ts, reflections.ts
types/             # TypeScript types
  api.ts           # API DTOs (ApiResponse<T>, auth, workspace, mood, subscription, support, resource, reflection types)
  notification.ts  # Notification-specific types
backend_docs/      # OpenAPI/Swagger docs from backend (openapi3.json, swagger.json, swagger.yaml)
```

---

## Architecture Rules

### Provider Order (Load-Bearing — Do Not Reorder)

The root layout in `app/layout.tsx` wraps children in this exact order:

```
ThemeProvider → AuthProvider → WorkspaceProvider
```

- `ThemeProvider` (`next-themes`) forces dark mode: `defaultTheme="dark"`, `enableSystem={false}`
- `AuthProvider` provides `user`, `isAuthenticated`, `isAdmin`, `login`, `verifyOtp`, `logout`
- `WorkspaceProvider` depends on `AuthContext` — it only fetches workspaces once `user` is loaded

### Auth Model

- **Tokens stored in `localStorage`** (`accessToken`, `refreshToken`). SSR cannot see them.
- **All auth-aware logic must run client-side** (use `"use client"` or hooks).
- **Admin distinction**:
  - Global admin: `isAdmin = !!user?.is_admin`
  - Workspace admin: `currentWorkspace?.role === "admin"`
  - `RoleGuard` component gates admin-only UI sections.
- **Axios interceptors** (`lib/api.ts`):
  - Request: injects `Authorization: Bearer <accessToken>` from localStorage
  - Response: single-retry refresh on 401, calls `/auth/refresh`, redirects to `/signin` on failure
  - Skip list: `/auth/refresh|signin|signup|verify|logout` — extend if adding token-less endpoints

### Route Groups

| Group | Routes | Notes |
|-------|--------|-------|
| `(auth)` | `/signin`, `/signup`, `/verify`, `/forgot-password` | No auth required |
| `(onboarding)` | `/onboarding`, `/payment?planId=&planName=` | Post-signup flow |
| `dashboard` | `/dashboard`, `/profile`, `/team`, `/analytics`, `/support`, `/support/[id]`, `/notifications`, `/pricing` | Auth required; some admin-gated |

### Mobile-First Layout Constraint

The root layout centers a `max-w-md` column:

```tsx
<div className="w-full max-w-md min-h-screen bg-[var(--background)] ...">
  {children}
</div>
```

All pages are designed for mobile viewport. Desktop shows the same UI in a centered phone-width card.

---

## Styling & Theme

- **Tailwind CSS v4** — configuration lives entirely in `app/globals.css` via `@theme` / CSS variables. There is **no `tailwind.config.ts`**.
- **Dark mode enforced** — `defaultTheme="dark"`, `enableSystem={false}`, `ThemeToggle` is hidden.
- **Key colors** (from `globals.css`):
  - Primary: `#E3C804` (gold)
  - Success: `#09D07D`
  - Warning: `#FF9533`
  - Error: `#F04438`
- **Font**: Manrope (Google Fonts, loaded via `next/font/google`)
- **shadcn/ui**: "new-york" style, components in `components/ui/`

---

## Services Layer

All backend communication goes through `services/*.ts`. Components and contexts call services, never `api` directly.

| Service | Key Methods |
|---------|-------------|
| `auth.ts` | `signIn`, `signUp`, `adminSignIn`, `verify`, `logout`, `getCurrentUser`, `updateProfile` |
| `mood.ts` | `submitMood`, `getTeamAnalysis`, `getMyAnalysis`, `getMyMoodHistory` |
| `workspace.ts` | `listWorkspaces`, `createWorkspace`, `getWorkspace`, `updateWorkspace`, `listMembers`, `inviteMembers`, `removeMember`, `listInvitations`, `accept/rejectInvitation` |
| `users.ts` | `getProfile`, `updateProfile`, `getAvatarUrl`, `getUploadUrl`, `confirmUpload`, `getUserStats` |
| `plans.ts` | `getPlans`, `getPlanById` |
| `subscriptions.ts` | `createSubscription`, `getMySubscriptions`, `getSubscriptionWithPlan`, `verifyPayment`, `cancelSubscription`, `getInvoiceUrl` |
| `resources.ts` | `createResource`, `getResources`, `recordView` |
| `notifications.ts` | `getNotifications`, `markAsRead`, `markAllAsRead`, `deleteNotification`, `broadcast` |
| `support.ts` | `listTickets`, `getTicket`, `createTicket`, `replyToTicket`, `uploadAttachment` |
| `reflections.ts` | `create`, `list`, `delete` |

All services return `ApiResponse<T>`: `{ successfully?: boolean, message?: string, data?: T }`.

---

## Mood System

### Color Interpolation

`lib/mood-constants.ts` is the single source of truth for mood colors.

- `getMoodColor(pleasantness, energy)` — bilinear interpolation across a 2D plane
- Four corner colors:
  - Low Pleasantness / Low Energy: `#314159`
  - Low Pleasantness / High Energy: `#48243D`
  - High Pleasantness / Low Energy: `#94C6D2`
  - High Pleasantness / High Energy: `#F7A300`

### MoodFlower Component

`components/MoodFlower.tsx` is a canvas-based animated flower for mood input.

- Uses `requestAnimationFrame` loop with time-based interpolation (half-life easing)
- Touch/mouse drag adjusts pleasantness (x) and energy (y)
- **Performance-critical**: uses refs and rAF loop, avoids React state during animation for smooth 60fps
- rAF-throttled drag handling to prevent parent state churn
- Snaps to nearest stage on release

### Post-Check-In Flow

After mood submission (`handleSubmitCheckIn`), the step transitions to `"actions"`:

- High energy (`y >= 5`): shows `PositiveActionCard` (share resource)
- Low energy (`y < 5`): shows `NegativeActionCard` (find inspiration)

---

## Feature Flags

`lib/feature-flags.ts` contains compile-time flags. Edit values, save, HMR picks up.

```typescript
export const FLAGS = {
  analytics: true,
  team: true,
  notifications: true,
  support: false,   // under construction
  pricing: true,
  payment: true,
  // Dashboard widgets
  teamMoodSection: true,
  paymentHistory: true,
  userManagement: true,
  shareResource: true,
  findInspiration: true,
  reflections: true,
  // Admin actions
  broadcastNotification: true,
  workspaceUpdate: true,
  invoiceDownload: true,
} as const;
```

Routes guarded by flags should call `notFound()` when disabled (see `app/dashboard/support/[id]/page.tsx` and `app/(onboarding)/payment/page.tsx` for the pattern).

---

## Backend Integration

- **Base URL**: `NEXT_PUBLIC_API_URL` env var, or default `http://localhost:4000/api/v1`
- **API Docs**: `backend_docs/openapi3.json`, `swagger.json`, `swagger.yaml`
- **Image uploads**: Backend serves avatars/attachments from `localhost:9000` (MinIO), configured in `next.config.ts` `images.remotePatterns`
- **Payment**: Razorpay integration in `app/(onboarding)/payment/page.tsx`. Requires `NEXT_PUBLIC_RAZORPAY_KEY_ID`.

---

## Important Constraints

1. **No SSR for auth data** — localStorage tokens are invisible to the server. Always use `"use client"` or client-side hooks for auth-dependent UI.
2. **No tailwind.config.ts** — Tailwind v4 uses CSS-only config in `app/globals.css`.
3. **No test runner** — do not invent one.
4. **Dark mode only** — never add light mode or system theme detection.
5. **Mobile-first** — all designs target phone viewport; desktop is just a centered column.
6. **Graph tools mandatory** — always try graphify + code-review-graph before manual search.
