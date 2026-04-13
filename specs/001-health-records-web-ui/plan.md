# Implementation Plan: Health Records Web UI

**Branch**: `001-health-records-web-ui` | **Date**: 2026-04-03 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `specs/001-health-records-web-ui/spec.md`

## Summary

Build a React 18 + Vite SPA that provides authenticated, role-aware access to
the `zyvia-api` health records digitalization backend. The application covers
four user stories: login/session management (P1), browsing and viewing records
(P2), uploading new records as a provider (P3), and admin record-type catalogue
management (P4). Each story is independently shippable.

Technical approach: typed API client hand-derived from `zyvia-api` models,
React Context for auth session, TanStack Query for server state, React Router v6
for navigation, Tailwind CSS for styling, Vitest + Testing Library + MSW for tests.

## Technical Context

**Language/Version**: TypeScript 5 (`strict: true`, no `any`)
**Primary Dependencies**: React 18, Vite, React Router v6, TanStack Query v5,
  Tailwind CSS v3, MSW v2, Vitest, @testing-library/react, axe-core
**Storage**: No client-side persistent storage. Auth token in-memory only
  (Principle VI — no localStorage/sessionStorage for tokens).
**Testing**: Vitest + @testing-library/react (unit & component); MSW (API
  contract mocking); axe-core (WCAG 2.1 AA automation)
**Target Platform**: Modern browsers (Chrome 120+, Firefox 120+, Safari 17+);
  responsive 320 px – 1920 px
**Project Type**: Web SPA (frontend only; `zyvia-api` is the backend)
**Performance Goals**: First page load < 3 s on broadband; records list first
  page < 3 s; upload confirmation < 2 min for 10 MB file (SC-001, SC-002, SC-004)
**Constraints**: WCAG 2.1 AA on all screens; no health data in URLs or console
  logs; token in httpOnly cookie via `POST /v1/auth` (zyvia-api dependency)
**Scale/Scope**: v1 SPA; 4 user stories; ~10 pages/views; ~20 shared components

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Pre-Research Gate ✅

| Principle | Check | Status |
|-----------|-------|--------|
| I. Component-First | Project structure decomposes every view into components before page assembly | ✅ PASS |
| II. API Contract Compliance | Typed client in `src/api/` mirrors `zyvia-api` models; MSW mocks use same shapes | ✅ PASS |
| III. Accessibility & Responsiveness | axe-core in test suite; responsive layout 320–1920 px planned | ✅ PASS |
| IV. Test-First | All tasks specify writing tests before implementation; TDD enforced | ✅ PASS |
| V. Simplicity | No global store; no extra abstractions; 4 stories only; no speculative features | ✅ PASS |
| VI. Security & Data Privacy | Token in-memory + httpOnly cookie; no health data in URLs; role guards client + server | ✅ PASS |

### Post-Design Re-check ✅

All six principles remain satisfied after Phase 1 design. No violations.

**Complexity Tracking**: No constitution violations to justify.

## Project Structure

### Documentation (this feature)

```text
specs/001-health-records-web-ui/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/
│   └── api-consumed.md  # zyvia-api endpoints consumed by the UI
└── tasks.md             # Phase 2 output (/speckit-tasks — NOT created here)
```

### Source Code (repository root)

```text
src/
├── api/
│   ├── client.ts           # Base fetch wrapper: base URL, auth header, error parsing
│   ├── auth.ts             # POST /v1/auth (login)
│   ├── records.ts          # GET /v1/records, GET /v1/records/:id, POST /v1/upload
│   └── record-types.ts     # GET/POST/PATCH /v1/record-types
├── components/
│   ├── common/             # Button, Input, Badge, Spinner, EmptyState, ErrorBanner,
│   │                       # Modal, ProgressBar, FileInput
│   ├── records/            # RecordCard, RecordList, RecordDetail, UploadForm,
│   │                       # RecordTypeFilter, PaginationControls
│   └── record-types/       # RecordTypeList, RecordTypeForm
├── pages/
│   ├── LoginPage.tsx
│   ├── RecordsPage.tsx       # List view (P2)
│   ├── RecordDetailPage.tsx  # Detail + download (P2)
│   ├── UploadPage.tsx        # Upload form (P3)
│   └── RecordTypesPage.tsx   # Admin catalogue (P4)
├── hooks/
│   ├── useAuth.ts            # Read AuthContext; expose login/logout actions
│   ├── useRecords.ts         # TanStack Query wrappers for records API
│   ├── useRecordTypes.ts     # TanStack Query wrappers for record-types API
│   └── useUpload.ts          # Upload state machine (idle→validating→uploading→done)
├── context/
│   └── AuthContext.tsx       # Session state provider; token in-memory
├── router/
│   └── ProtectedRoute.tsx    # Redirect unauthenticated users; role-gate wrapper
├── types/
│   └── api.ts                # TypeScript types mirroring zyvia-api models
└── main.tsx                  # Vite entry: ReactDOM.createRoot, Router, QueryClientProvider

tests/
├── contract/                 # MSW handlers + fetch tests against zyvia-api OpenAPI shapes
├── integration/              # Full page renders with MSW; role-gate tests; a11y audits
└── unit/                     # Hook unit tests; utility functions; client error parsing

public/
└── vite.svg (placeholder)

index.html                    # Vite HTML entry
vite.config.ts
tailwind.config.ts
tsconfig.json
vitest.config.ts
.env.example                  # VITE_API_BASE_URL=http://localhost:3000/v1
```

**Structure Decision**: Single SPA project at the repository root. No monorepo
wrapper — the UI repo is standalone and communicates with the sibling `zyvia-api`
repo over HTTP. This is the simplest structure that satisfies all four user stories.

## Complexity Tracking

> No violations. All complexity falls within constitution principles.
