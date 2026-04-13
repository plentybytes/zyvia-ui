---

description: "Task list for Health Records Web UI"
---

# Tasks: Health Records Web UI

**Input**: Design documents from `specs/001-health-records-web-ui/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/api-consumed.md ✅

**Tests**: Constitution Principle IV (Test-First) is NON-NEGOTIABLE. Test tasks are
MANDATORY for every user story. Write tests first, confirm they fail, then implement.

**Organization**: Tasks grouped by user story to enable independent implementation and
delivery of each story as an MVP increment.

## Format: `[ID] [P?] [Story?] Description — file path`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1–US4)
- Exact file paths in all descriptions

## Path Conventions

- Source: `src/` at repository root
- Tests: `tests/unit/`, `tests/integration/`, `tests/contract/`
- Config: repository root (vite.config.ts, tailwind.config.ts, etc.)

---

## Phase 1: Setup

**Purpose**: Project initialization and toolchain configuration

- [x] T001 Initialize Vite + React 18 + TypeScript 5 project (`npm create vite@latest . -- --template react-ts`) at repository root
- [x] T002 Install and configure Tailwind CSS v3 — `tailwind.config.ts`, `src/index.css`
- [x] T003 [P] Install and configure Vitest + @testing-library/react + @testing-library/user-event — `vitest.config.ts`
- [x] T004 [P] Install and configure ESLint (TypeScript rules, strict mode) — `eslint.config.js`
- [x] T005 [P] Install and configure MSW v2 — `tests/contract/server.ts` (mock server), `tests/contract/handlers.ts` (all route handlers)
- [x] T006 [P] Create `.env.example` with `VITE_API_BASE_URL=http://localhost:3000/v1` at repository root
- [x] T007 Create `npm run` scripts in `package.json`: `dev`, `build`, `preview`, `test`, `test:unit`, `test:integration`, `test:contract`, `test:coverage`, `lint`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared infrastructure that ALL user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T008 Create all API TypeScript types (mirrored from zyvia-api models) in `src/types/api.ts` — `AuthUser`, `RecordType`, `HealthRecordSummary`, `HealthRecordDetail`, `ListRecordsResult`, `ProblemDetail`, `SessionState`, `UploadState`, `MimeType`
- [x] T009 Create base API fetch client in `src/api/client.ts` — base URL from `VITE_API_BASE_URL`, attach `Authorization: Bearer` header, parse RFC 7807 `ProblemDetail` errors, throw typed `ApiError`
- [x] T010 [P] Create MSW handlers for all zyvia-api endpoints in `tests/contract/handlers.ts` — `GET /v1/health`, `GET /v1/records`, `GET /v1/records/:id`, `POST /v1/upload`, `GET /v1/record-types`, `POST /v1/record-types`, `PATCH /v1/record-types/:id`
- [x] T011 Create `AuthContext` in `src/context/AuthContext.tsx` — `SessionState` shape (`user`, `token`, `isLoading`); token stored in-memory only (no localStorage); expose `login(token)` and `logout()` actions
- [x] T012 Create `ProtectedRoute` component in `src/router/ProtectedRoute.tsx` — redirects unauthenticated users to `/login`; accepts optional `requiredRole` prop for role-gating
- [x] T013 Create common shared components in `src/components/common/`: `Button.tsx`, `Input.tsx`, `Spinner.tsx`, `Badge.tsx`, `EmptyState.tsx`, `ErrorBanner.tsx`, `Modal.tsx`
- [x] T014 Set up React Router v6 with all routes in `src/main.tsx` — `QueryClientProvider` (TanStack Query), `AuthContext.Provider`, routes: `/login` (public), `/records` (patient+provider), `/records/:id` (patient+provider), `/upload` (provider only), `/record-types` (admin only)

**Checkpoint**: Foundation ready — user story implementation can begin

---

## Phase 3: User Story 1 — Secure Login & Session Management (Priority: P1) 🎯 MVP

**Goal**: Users can authenticate with a JWT token, be routed to a role-appropriate home
screen, and log out with full session clearance.

**Independent Test**: Open the app unauthenticated → redirected to `/login`. Submit a
valid dev JWT → redirected to `/records` (patient/provider) or `/record-types` (admin).
Log out → session cleared, `/records` no longer accessible.

**Note on auth dependency**: `POST /v1/auth` is not yet implemented in `zyvia-api`. The
login form is built and unit/component-tested with MSW. Integration against a live auth
endpoint is deferred.

### Tests for User Story 1 ⚠️ Write FIRST — confirm they FAIL before implementing

- [x] T015 [P] [US1] Unit test for `useAuth` hook — login sets in-memory token, logout clears it, unauthenticated state is correct — `tests/unit/useAuth.test.ts`
- [x] T016 [P] [US1] Integration test for `LoginPage` — renders form, submits dev JWT, confirms redirect to `/records` — `tests/integration/LoginPage.test.tsx`
- [x] T017 [P] [US1] Role-redirect test — admin login redirects to `/record-types`; patient/provider to `/records` — `tests/integration/LoginPage.test.tsx`
- [x] T018 [P] [US1] Protected-route test — unauthenticated access to `/records` redirects to `/login` — `tests/integration/ProtectedRoute.test.tsx`
- [x] T019 [P] [US1] Session-expiry test — expired token causes redirect to `/login` with message — `tests/integration/ProtectedRoute.test.tsx`
- [x] T020 [P] [US1] Accessibility audit for `LoginPage` — zero axe-core violations at 320 px and 1280 px — `tests/integration/LoginPage.test.tsx`

### Implementation for User Story 1

- [x] T021 [P] [US1] Implement `src/api/auth.ts` — `login(token: string): Promise<void>` (stores token; stubs `POST /v1/auth` for when endpoint exists) and `logout(): void`
- [x] T022 [US1] Implement `useAuth` hook in `src/hooks/useAuth.ts` — reads `AuthContext`; exposes `user`, `isAuthenticated`, `login`, `logout`
- [x] T023 [US1] Implement `LoginPage` in `src/pages/LoginPage.tsx` — JWT token input field (dev mode), submit button, error display for invalid token; calls `useAuth().login`; redirects on success based on role

**Checkpoint**: User Story 1 fully functional — login/logout works for all three roles independently

---

## Phase 4: User Story 2 — Browse & View Health Records (Priority: P2)

**Goal**: Authenticated patients and providers can paginate through a list of health
records and open a detail view with document download.

**Independent Test**: Log in as patient → navigate to `/records` → see only own records
→ open a record → detail view shows metadata and download link. Pagination loads more
records without losing scroll position. Filter by record type narrows results.

### Tests for User Story 2 ⚠️ Write FIRST — confirm they FAIL before implementing

- [x] T024 [P] [US2] Contract test for `GET /v1/records` — correct query params sent (`patient_id`, `cursor`, `limit`, `record_type_id`), response shape matches `ListRecordsResult` — `tests/contract/records.test.ts`
- [x] T025 [P] [US2] Contract test for `GET /v1/records/:id` — returns `HealthRecordDetail` shape including `download_url`; 403 for administrator role — `tests/contract/records.test.ts`
- [x] T026 [P] [US2] Unit test for `useRecords` hook — pagination state, filter param, `next_cursor` forwarding — `tests/unit/useRecords.test.ts`
- [x] T027 [P] [US2] Integration test for `RecordsPage` — renders list, shows `EmptyState` when empty, filter controls change results — `tests/integration/RecordsPage.test.tsx`
- [x] T028 [P] [US2] Integration test for `RecordDetailPage` — renders all metadata fields, shows download button, shows "access expired" state when `download_url_expires_at` is in the past — `tests/integration/RecordDetailPage.test.tsx`
- [x] T029 [P] [US2] Administrator-blocked test — admin accessing `/records` sees access-denied message, not a crash — `tests/integration/RecordsPage.test.tsx`
- [x] T030 [P] [US2] Accessibility audit for `RecordsPage` and `RecordDetailPage` — zero axe-core violations — `tests/integration/RecordsPage.test.tsx`

### Implementation for User Story 2

- [x] T031 [P] [US2] Implement `GET /v1/records` and `GET /v1/records/:id` in `src/api/records.ts` — typed params, cursor forwarding, error parsing
- [x] T032 [US2] Implement `useRecords` hook in `src/hooks/useRecords.ts` — TanStack Query infinite query; `patient_id` from `AuthUser.sub`; `record_type_id` filter param
- [x] T033 [P] [US2] Implement `RecordCard` component in `src/components/records/RecordCard.tsx` — displays `HealthRecordSummary` fields: record type badge, filename, size, date
- [x] T034 [P] [US2] Implement `RecordTypeFilter` component in `src/components/records/RecordTypeFilter.tsx` — dropdown of active `RecordType` list; `onChange` callback
- [x] T035 [P] [US2] Implement `PaginationControls` component in `src/components/records/PaginationControls.tsx` — "Load more" button; disabled when `!has_more`
- [x] T036 [US2] Implement `RecordList` component in `src/components/records/RecordList.tsx` — renders `RecordCard` list, `EmptyState`, `PaginationControls`, `Spinner` while loading
- [x] T037 [US2] Implement `RecordsPage` in `src/pages/RecordsPage.tsx` — `RecordList` + `RecordTypeFilter`; shows `ErrorBanner` for administrator role (403)
- [x] T038 [P] [US2] Implement `RecordDetail` component in `src/components/records/RecordDetail.tsx` — all `HealthRecordDetail` fields; download button with expiry check; "link expired" state
- [x] T039 [US2] Implement `RecordDetailPage` in `src/pages/RecordDetailPage.tsx` — fetches by `:id`; wraps `RecordDetail`; back navigation

**Checkpoint**: User Stories 1 AND 2 work independently — records browsable after login

---

## Phase 5: User Story 3 — Upload a Health Record (Priority: P3)

**Goal**: Authenticated providers can select a patient, choose a record type, attach a
document, and submit it with progress feedback.

**Independent Test**: Log in as provider → navigate to `/upload` → select record type
→ attach a PDF ≤50 MB → submit → progress bar → success confirmation → record appears
in `/records`. Non-provider roles see access denied.

### Tests for User Story 3 ⚠️ Write FIRST — confirm they FAIL before implementing

- [x] T040 [P] [US3] Contract test for `POST /v1/upload` — correct multipart fields sent (`patient_id`, `record_type_id`, file); 201 on success; 413 for oversized file; 422 for unsupported MIME — `tests/contract/upload.test.ts`
- [x] T041 [P] [US3] Unit test for `useUpload` hook — state machine transitions (idle→validating→uploading→success/error); client-side size and MIME validation — `tests/unit/useUpload.test.ts`
- [x] T042 [P] [US3] Integration test for `UploadPage` — form renders for provider; file validation shows error before submission; progress shown during upload; success state shown after — `tests/integration/UploadPage.test.tsx`
- [x] T043 [P] [US3] Provider-only access test — patient and admin accessing `/upload` see access-denied; upload form not rendered — `tests/integration/UploadPage.test.tsx`
- [x] T044 [P] [US3] Network-error retry test — upload failure shows error message with retry affordance; file selection preserved — `tests/integration/UploadPage.test.tsx`
- [x] T045 [P] [US3] Accessibility audit for `UploadPage` — zero axe-core violations; keyboard-accessible file picker and drag-and-drop — `tests/integration/UploadPage.test.tsx`

### Implementation for User Story 3

- [x] T046 [P] [US3] Implement `FileInput` component in `src/components/common/FileInput.tsx` — drag-and-drop + button picker; shows filename and size after selection; keyboard accessible; `accept` and `maxSize` props
- [x] T047 [P] [US3] Implement `ProgressBar` component in `src/components/common/ProgressBar.tsx` — 0–100% progress; ARIA `progressbar` role
- [x] T048 [US3] Implement `POST /v1/upload` in `src/api/records.ts` — builds `FormData` with `patient_id`, `record_type_id`, file; optional `Idempotency-Key` header; streams upload progress via `XMLHttpRequest` or fetch with progress polyfill
- [x] T049 [US3] Implement `useUpload` hook in `src/hooks/useUpload.ts` — `UploadState` machine; client-side MIME and size validation before fetch; exposes `upload(fields)`, `reset()`, `state`
- [x] T050 [US3] Implement `UploadForm` component in `src/components/records/UploadForm.tsx` — patient ID field (pre-filled for provider from session), `RecordType` selector (active types only), `FileInput`, `ProgressBar`, submit button (disabled during upload); error and success states
- [x] T051 [US3] Implement `UploadPage` in `src/pages/UploadPage.tsx` — role-gate: renders `UploadForm` for provider; `ErrorBanner` (access denied) for patient and administrator

**Checkpoint**: User Stories 1, 2, AND 3 independently functional — full provider workflow complete

---

## Phase 6: User Story 4 — Manage Record Types (Priority: P4)

**Goal**: Administrators can view the full type catalogue (including inactive), create new
types, and toggle active/inactive status.

**Independent Test**: Log in as administrator → navigate to `/record-types` → see all
types including inactive → create a new type → appears in catalogue. Confirm the new
type also appears in the upload form type selector (P3). Non-admin roles see access denied.

### Tests for User Story 4 ⚠️ Write FIRST — confirm they FAIL before implementing

- [x] T052 [P] [US4] Contract test for `GET /v1/record-types` — active-only for patient/provider; includes inactive when `include_inactive=true` for admin — `tests/contract/record-types.test.ts`
- [x] T053 [P] [US4] Contract test for `POST /v1/record-types` — correct body sent; 201 returns new type; 422 on validation error — `tests/contract/record-types.test.ts`
- [x] T054 [P] [US4] Contract test for `PATCH /v1/record-types/:id` — only `description` and `is_active` sent (not `name`); 200 returns updated type — `tests/contract/record-types.test.ts`
- [x] T055 [P] [US4] Unit test for `useRecordTypes` hook — list, create, update mutations invalidate cache — `tests/unit/useRecordTypes.test.ts`
- [x] T056 [P] [US4] Integration test for `RecordTypesPage` — lists all types for admin; create form submits and updates list; toggle inactive updates `is_active` badge — `tests/integration/RecordTypesPage.test.tsx`
- [x] T057 [P] [US4] Admin-only access test — patient and provider accessing `/record-types` (management) see access denied — `tests/integration/RecordTypesPage.test.tsx`
- [x] T058 [P] [US4] Duplicate-name error test — submitting a duplicate name shows inline field error — `tests/integration/RecordTypesPage.test.tsx`
- [x] T059 [P] [US4] Accessibility audit for `RecordTypesPage` — zero axe-core violations — `tests/integration/RecordTypesPage.test.tsx`

### Implementation for User Story 4

- [x] T060 [US4] Implement `src/api/record-types.ts` — `listRecordTypes(includeInactive)`, `createRecordType(body)`, `updateRecordType(id, body)`; all typed against `data-model.md` shapes
- [x] T061 [US4] Implement `useRecordTypes` hook in `src/hooks/useRecordTypes.ts` — TanStack Query queries + mutations; cache invalidation on create/update
- [x] T062 [P] [US4] Implement `RecordTypeList` component in `src/components/record-types/RecordTypeList.tsx` — table of types: name, description, `is_active` badge, edit button
- [x] T063 [P] [US4] Implement `RecordTypeForm` component in `src/components/record-types/RecordTypeForm.tsx` — create form (name required, description optional); inline validation; duplicate-name error display
- [x] T064 [US4] Implement `RecordTypesPage` in `src/pages/RecordTypesPage.tsx` — role-gate: admin sees `RecordTypeList` + `RecordTypeForm` + toggle-active affordance; non-admin sees `ErrorBanner` (access denied)

**Checkpoint**: All four user stories independently functional

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that span multiple user stories

- [x] T065 [P] Add global 401 interceptor to `src/api/client.ts` — on `401` response from any endpoint, call `logout()` and redirect to `/login` with "session expired" message
- [x] T066 [P] Add backend-unavailable `ErrorBanner` to root layout — call `GET /v1/health` on mount; show banner if API unreachable (covers edge case from spec)
- [x] T067 Add download link expiry check to `RecordDetail` component in `src/components/records/RecordDetail.tsx` — compare `download_url_expires_at` to `Date.now()`; show "link expired — refresh" state with a refetch action
- [x] T068 [P] Add responsive layout smoke tests at 320 px and 1280 px — verify no horizontal scroll on all pages — `tests/integration/responsive.test.tsx`
- [x] T069 [P] Documentation updates — update `CLAUDE.md` manual additions section with finalized tech decisions; verify quickstart.md matches actual npm scripts
- [ ] T070 Run `quickstart.md` validation end-to-end: start zyvia-api, generate tokens for all three roles, verify each role's flows work as described
- [x] T071 [P] Production build smoke test — `npm run build` succeeds with zero TypeScript errors; `npm run preview` serves app without console errors

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Setup (Phase 1) — **BLOCKS all user stories**
- **US1 (Phase 3)**: Depends on Foundational — no dependency on US2/3/4
- **US2 (Phase 4)**: Depends on Foundational — no dependency on US1/3/4 (login can be tested with MSW)
- **US3 (Phase 5)**: Depends on Foundational — benefits from US2 (record type selector reuses `useRecordTypes`); independently testable
- **US4 (Phase 6)**: Depends on Foundational — no dependency on US1/2/3
- **Polish (Phase 7)**: Depends on all desired user stories being complete

### User Story Dependencies

- **US1 (P1)**: After Foundational — no story dependencies
- **US2 (P2)**: After Foundational — no story dependencies
- **US3 (P3)**: After Foundational — `RecordType` selector reuses `useRecordTypes` from US4 if done, else fetches independently
- **US4 (P4)**: After Foundational — no story dependencies

### Within Each User Story

1. Tests MUST be written and confirmed failing before any implementation task
2. API client function before hooks
3. Leaf components before composite components
4. Components before pages
5. Story complete before moving to next priority

---

## Parallel Opportunities

### Parallel across user stories (after Foundational complete)

With multiple developers, all four story phases can start simultaneously after Phase 2:

```bash
# Developer A: US1 — T015–T023
# Developer B: US2 — T024–T039
# Developer C: US3 — T040–T051
# Developer D: US4 — T052–T064
```

### Parallel within Phase 2 (Foundational)

```bash
# Parallel:
T009  # api/client.ts
T010  # MSW handlers
T011  # AuthContext
T012  # ProtectedRoute
T013  # Common components
# Sequential after T009:
T014  # Router (needs AuthContext + ProtectedRoute)
```

### Parallel within User Story 2

```bash
# Launch all tests together (T024–T030):
T024  # contract: GET /v1/records
T025  # contract: GET /v1/records/:id
T026  # unit: useRecords
T027  # integration: RecordsPage
T028  # integration: RecordDetailPage
T029  # integration: admin-blocked
T030  # a11y

# Launch all leaf components together (T033–T035):
T033  # RecordCard
T034  # RecordTypeFilter
T035  # PaginationControls
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1 (Login)
4. **STOP and VALIDATE**: All three roles can log in, reach correct home screen, and log out
5. Deploy/demo if ready

### Incremental Delivery

1. Setup + Foundational → infrastructure ready
2. US1 → login works → **MVP checkpoint**
3. US2 → records browsable → **Patient/provider value delivered**
4. US3 → upload works → **Provider write path complete**
5. US4 → type management → **Admin workflow complete**
6. Polish → production-ready

### Parallel Team Strategy

With 4 developers after Foundational:

- Dev A → US1 (Login)
- Dev B → US2 (Browse & View)
- Dev C → US3 (Upload)
- Dev D → US4 (Record Types)

Stories integrate independently; each delivers value on its own.

---

## Notes

- `[P]` = different files, no task dependencies — safe to run in parallel
- `[US?]` label maps each task to its user story for traceability
- Tests MUST fail before implementation — Red-Green-Refactor (Principle IV, NON-NEGOTIABLE)
- `administrator` role (NOT `admin`) — matches zyvia-api `UserRole` type exactly
- Token stored in-memory only — no localStorage/sessionStorage (Principle VI)
- Every page needs axe-core audit — zero WCAG 2.1 AA violations required (Principle III)
- Cursor values from `next_cursor` MUST be forwarded opaquely — never decoded (Principle II)
