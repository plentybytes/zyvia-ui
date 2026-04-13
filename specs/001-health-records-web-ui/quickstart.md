# Quickstart: Health Records Web UI

**Feature**: 001-health-records-web-ui
**Date**: 2026-04-03
**Prerequisites**: Node.js 20 LTS, npm, Docker (for zyvia-api)

---

## 1. Start the API backend (zyvia-api)

The UI requires a running `zyvia-api` instance. In a separate terminal:

```bash
cd ../zyvia-api

# First-time setup only:
cp .env.example .env
npm run dev:token -- --generate-keys   # generates ./keys/dev-private.pem + dev-public.pem
docker compose up -d                    # starts PostgreSQL + MinIO
npm run db:migrate
npm run db:seed

# Every time:
npm run dev        # starts API on http://localhost:3000
```

Verify: `curl http://localhost:3000/v1/health` → `{"status":"ok","version":"1.0.0"}`

OpenAPI docs: http://localhost:3000/v1/docs

---

## 2. Generate a dev JWT

The `POST /v1/auth` login endpoint is not yet implemented in `zyvia-api`
(see research.md Decision 5). For local development, generate tokens manually:

```bash
# In zyvia-api directory:

# Patient token (sub = patient UUID)
npm run dev:token -- --role patient --sub 00000000-0000-0000-0000-000000000001

# Provider token
npm run dev:token -- --role provider --sub 00000000-0000-0000-0000-000000000002

# Administrator token
npm run dev:token -- --role administrator --sub 00000000-0000-0000-0000-000000000003
```

Copy the printed JWT — you'll paste it into the dev login form (see step 4).

---

## 3. Set up the UI

```bash
cd ../zyvia-ui

# Install dependencies (first time):
npm install

# Configure environment:
cp .env.example .env
# .env contains: VITE_API_BASE_URL=http://localhost:3000/v1
```

---

## 4. Run the UI in development mode

```bash
npm run dev     # starts Vite dev server on http://localhost:5173
```

Open http://localhost:5173 in your browser.

**Dev login**: Paste a JWT from step 2 into the token field on the login screen.
The form accepts raw JWT strings for local development.

---

## 5. Run tests

```bash
# All tests:
npm test

# Unit tests only (no API needed):
npm run test:unit

# Component/integration tests (MSW mocks — no API needed):
npm run test:integration

# Contract tests (requires running zyvia-api on port 3000):
npm run test:contract

# With coverage:
npm run test:coverage

# Accessibility audit (axe-core — runs as part of integration tests):
npm test -- --reporter=verbose
```

---

## 6. Build for production

```bash
npm run build       # outputs to dist/
npm run preview     # serves dist/ locally for smoke-testing
```

---

## 7. Role-specific flows to verify manually

### Patient (role=patient)
1. Log in with a patient JWT
2. Navigate to Records — should see only records where `patient_id === token.sub`
3. Open a record → detail view with download link
4. Attempt to navigate to `/upload` → should be redirected or see access denied

### Provider (role=provider)
1. Log in with a provider JWT
2. Navigate to Records — can view any patient's records by entering a `patient_id`
3. Navigate to Upload → upload form available; select record type, attach PDF/JPEG/PNG/DICOM
4. Submit → progress bar → confirmation with record ID

### Administrator (role=administrator)
1. Log in with an admin JWT
2. Navigate to Record Types → full catalogue including inactive types
3. Create a new record type
4. Toggle an existing type inactive
5. Navigate to Records → should see access-denied message (administrators cannot view records)

---

## 8. Environment variables reference

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_BASE_URL` | `http://localhost:3000/v1` | Base URL for all zyvia-api calls |

---

## 9. Common issues

| Problem | Fix |
|---------|-----|
| `401 Unauthorized` on API calls | JWT has expired — regenerate with `dev:token` |
| `503 Service Unavailable` on records | zyvia-api Docker containers not running — `docker compose up -d` in zyvia-api |
| CORS errors in browser | Check `VITE_API_BASE_URL` matches the port zyvia-api is running on |
| Empty records list | Seed patient records via zyvia-api integration tests or direct DB insert |
