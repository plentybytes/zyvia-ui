# Research: Health Records Web UI

**Feature**: 001-health-records-web-ui
**Date**: 2026-04-03

---

## Decision 1: UI Framework

**Decision**: React 18 + Vite (SPA)

**Rationale**:
- Mandated by the constitution (v1.1.1, Technology Stack section).
- React's component model maps directly to Principle I (Component-First).
- Vite provides sub-second HMR and a minimal configuration surface; no SSR
  needed for v1 (all data is auth-gated, so SEO is irrelevant).
- Vite + vitest share the same transform pipeline, reducing tooling friction.

**Alternatives considered**:
- Next.js 14 — strong SSR/SSG story; adds complexity (server components,
  routing conventions) with no v1 benefit given fully auth-gated content.
- Remix — similar reasoning; overkill for v1 SPA.

---

## Decision 2: Styling

**Decision**: Tailwind CSS v3

**Rationale**:
- Mandated by the constitution (v1.1.1, Technology Stack section).
- Utility-first approach eliminates naming collisions across components without
  CSS Modules boilerplate.
- `@tailwindcss/forms` plugin provides consistent accessible form base styles
  with minimal effort (supports Principle III).

**Alternatives considered**:
- CSS Modules — good for larger teams; more boilerplate for a single-team v1 SPA.
- styled-components — runtime CSS-in-JS adds bundle overhead without benefit.

---

## Decision 3: State Management

**Decision**: React Context (AuthContext) + TanStack Query v5 for server state

**Rationale**:
- Auth session fits naturally into a single React Context (small, stable,
  consumed widely).
- Server state (records, record types) needs cache invalidation, pagination,
  and refetch-on-focus; TanStack Query handles all of this without a global
  store pattern (Principle V — Simplicity).
- No Redux, Zustand, or Jotai needed for v1 — constitution prohibits global
  store unless a documented scaling problem exists.

**Alternatives considered**:
- Zustand — lighter than Redux; still an extra dependency; TanStack Query
  already covers the server-state use case more completely.
- SWR — similar to TanStack Query but less ergonomic for mutations and
  pagination.

---

## Decision 4: HTTP Client & API Layer

**Decision**: Native `fetch` wrapped in a thin typed client; types hand-derived
from `zyvia-api` source models (not generated for v1)

**Rationale**:
- `zyvia-api` runs `@fastify/swagger` which exposes a Swagger UI at
  `/v1/docs` in non-production mode but does not publish a pre-built
  OpenAPI JSON artifact to an accessible URL; auto-generation requires a
  running server and a build step.
- For v1, hand-maintaining types that mirror `zyvia-api/src/models/` is
  simpler than setting up a codegen pipeline (Principle V).
- The typed client (`src/api/*.ts`) will be the single integration boundary;
  if codegen is adopted later, only that layer changes.
- Types will be reviewed and updated whenever `zyvia-api` model files change
  (enforced via PR checklist).

**Alternatives considered**:
- `openapi-typescript` codegen — correct long-term; requires a running API
  server or committed OpenAPI JSON during CI; premature for v1.
- Axios — heavier; native `fetch` is sufficient; constitution discourages
  Axios unless justified.

---

## Decision 5: Authentication (Critical Dependency)

**Decision**: Login form calls `POST /v1/auth` (endpoint to be added to
`zyvia-api`); token stored in an `httpOnly` cookie set by the UI BFF or by
the API response; in-memory fallback for dev using `zyvia-api` dev:token

**Rationale**:
- `zyvia-api` has no login endpoint today; Decision 5 in the zyvia-api
  research states "Identity provider issues tokens; this service only
  verifies them". For v1 web UI, the simplest path is a thin
  `POST /v1/auth` endpoint on zyvia-api that accepts credentials and
  returns a signed JWT — avoiding a separate IdP deployment.
- Token MUST be stored in an `httpOnly` cookie (Principle VI); the API must
  set the `Set-Cookie` header on the auth response, or the UI must
  immediately hand the token to a server-side cookie setter.
- **Dev workflow**: use `npm run dev:token -- --role provider --sub <id>`
  in `zyvia-api` to generate test JWTs; the dev login form accepts any JWT
  string for local testing without a real auth endpoint.

**External dependency**: `zyvia-api` MUST expose `POST /v1/auth` before
  User Story 1 (Login) can be fully integration-tested against a live API.
  The UI login form can be built and unit/component-tested independently.

**Alternatives considered**:
- Auth0 / AWS Cognito — correct for production scale; excessive for v1;
  adds third-party dependency and credential configuration overhead.
- localStorage token storage — explicitly prohibited by Principle VI.

---

## Decision 6: Testing Strategy

**Decision**: Vitest + @testing-library/react for unit and component tests;
  MSW (Mock Service Worker) for contract-level API mocking

**Rationale**:
- Vitest matches `zyvia-api` test tooling (constitution requirement for
  consistency).
- @testing-library/react encourages testing user behaviour rather than
  implementation details (aligns with Principle IV — Test-First).
- MSW intercepts fetch at the network level, making mocked responses
  behaviorally identical to real API responses (Principle II — mock data
  MUST mirror real API shape).
- axe-core via `@axe-core/react` or `jest-axe` equivalent for automated
  WCAG 2.1 AA checks per Principle III.

**Alternatives considered**:
- Jest — valid; Vitest is faster (native ESM, no Babel) and compatible with
  Vite's transform pipeline.
- Cypress/Playwright for unit tests — overkill; reserved for future E2E
  suite.

---

## Decision 7: Routing

**Decision**: React Router v6 (declarative routes, nested layouts)

**Rationale**:
- Industry-standard for React SPA routing; minimal bundle overhead.
- Route-level code splitting (`lazy` + `Suspense`) defers loading of
  admin-only pages for non-admin users.
- Protected route wrapper enforces Principle VI (unauthenticated users
  redirected to login).

**Alternatives considered**:
- TanStack Router — type-safe; still maturing; Principle V advises against
  switching if React Router solves the problem.

---

## All NEEDS CLARIFICATION items resolved

| Item | Resolution |
|------|------------|
| UI Framework | React 18 + Vite (SPA) |
| Styling | Tailwind CSS v3 |
| State management | React Context (auth) + TanStack Query (server state) |
| API layer | Hand-typed client mirroring zyvia-api models; native fetch |
| Auth token storage | httpOnly cookie via POST /v1/auth (zyvia-api dependency) |
| Testing | Vitest + @testing-library/react + MSW + axe-core |
| Routing | React Router v6 |

## External Dependencies Identified

| Dependency | Blocking | Impact |
|------------|----------|--------|
| `zyvia-api` `POST /v1/auth` endpoint | User Story 1 integration tests | Build UI form independently; integration tests require API endpoint |
| `zyvia-api` running locally (port 3000) | Integration tests | Use MSW mocks for component tests; integration tests need live API |
