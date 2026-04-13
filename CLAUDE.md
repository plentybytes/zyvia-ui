# zyvia-ui Development Guidelines

Auto-generated from all feature plans. Last updated: 2026-04-03

## Active Technologies

- TypeScript 5 (`strict: true`, no `any`) + React 18, Vite, React Router v6, TanStack Query v5, (001-health-records-web-ui)

## Project Structure

```text
src/
├── api/            # Typed fetch wrappers (auth, records, record-types)
├── components/     # common/, records/, record-types/ component groups
├── pages/          # LoginPage, RecordsPage, RecordDetailPage, UploadPage, RecordTypesPage
├── hooks/          # useAuth, useRecords, useRecordTypes, useUpload
├── context/        # AuthContext (session + in-memory token)
├── router/         # ProtectedRoute (auth + role guards)
├── types/          # api.ts — types mirroring zyvia-api models
└── main.tsx

tests/
├── contract/       # MSW + fetch tests against zyvia-api shapes
├── integration/    # Full page renders, role-gate tests, axe-core a11y
└── unit/           # Hook unit tests, client error parsing
```

## Commands

```bash
npm run dev              # Vite dev server — http://localhost:5173
npm test                 # All tests (Vitest)
npm run test:unit        # Unit tests (no API needed)
npm run test:integration # Component tests with MSW (no API needed)
npm run test:contract    # Contract tests (requires zyvia-api on :3000)
npm run test:coverage    # Coverage report
npm run build            # Production build → dist/
npm run lint             # ESLint + TypeScript checks
```

## Code Style

TypeScript 5 (`strict: true`, no `any`): Follow standard conventions

## Recent Changes

- 001-health-records-web-ui: Added TypeScript 5 (`strict: true`, no `any`) + React 18, Vite, React Router v6, TanStack Query v5,

<!-- MANUAL ADDITIONS START -->
## API Backend

- **zyvia-api** runs at `http://localhost:3000/v1` (port 3000, prefix /v1)
- Roles: `patient` | `provider` | `administrator` (NOT "admin")
- Auth: JWT RS256 — `Authorization: Bearer <token>`; tokens stored **in-memory only** (never localStorage)
- Dev tokens: `cd ../zyvia-api && npm run dev:token -- --role provider --sub <uuid>`
- `POST /v1/auth` is a **pending zyvia-api dependency** — use dev:token for local testing
- Administrators CANNOT access `GET /v1/records` or `GET /v1/records/:id` (returns 403)
- File uploads: PDF/JPEG/PNG/DICOM only, max 50 MB, multipart form-data
- Errors: RFC 7807 `{ type, title, status, detail, instance }` — always display `detail` to user
- Swagger UI (dev only): http://localhost:3000/v1/docs

## Constitution Reference

- Constitution: `.specify/memory/constitution.md` (v1.1.1)
- 6 principles: Component-First, API Contract Compliance, Accessibility (NON-NEG),
  Test-First (NON-NEG), Simplicity, Security & Data Privacy
- Definition of Done: see constitution § Development Workflow
<!-- MANUAL ADDITIONS END -->
