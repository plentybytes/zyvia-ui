# Data Model: Health Records Web UI

**Feature**: 001-health-records-web-ui
**Date**: 2026-04-03
**Source of truth**: `zyvia-api/src/models/` (types hand-mirrored to `src/types/api.ts`)

All types below MUST match the corresponding `zyvia-api` model definitions exactly.
Any divergence is a Principle II violation and MUST be caught by contract tests.

---

## API Response Types

### AuthUser (client-side session shape)

Decoded from the JWT payload stored in-memory during the session.
Never persisted to localStorage or sessionStorage (Principle VI).

```typescript
interface AuthUser {
  sub: string;       // User's UUID — also the patient_id for role=patient
  role: 'patient' | 'provider' | 'administrator';
}
```

### RecordType

Source: `zyvia-api/src/models/record-type.ts`

```typescript
interface RecordType {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  created_at: string;   // ISO 8601 date string (Date serialised by API)
  updated_at: string;
}
```

### HealthRecordSummary

Returned by `GET /v1/records` (list). Source: `zyvia-api/src/models/health-record.ts`

```typescript
type MimeType = 'application/pdf' | 'image/jpeg' | 'image/png' | 'application/dicom';

interface HealthRecordSummary {
  id: string;
  patient_id: string;
  record_type: RecordType;   // Embedded, not just an ID
  file_name: string;
  file_size_bytes: number;
  mime_type: MimeType;
  created_at: string;
}
```

### HealthRecordDetail

Returned by `GET /v1/records/:id`. Extends HealthRecordSummary.
Source: `zyvia-api/src/models/health-record.ts`

```typescript
interface HealthRecordDetail extends HealthRecordSummary {
  download_url: string;             // Presigned S3 URL (time-limited)
  download_url_expires_at: string;  // ISO 8601 — UI MUST check before download
}
```

### ListRecordsResult

Envelope returned by `GET /v1/records`. Source: `zyvia-api/src/models/health-record.ts`

```typescript
interface ListRecordsResult {
  data: HealthRecordSummary[];
  next_cursor: string | null;   // Opaque — MUST NOT be decoded or mutated by UI
  has_more: boolean;
}
```

### ProblemDetail

Error envelope for all 4xx/5xx responses. RFC 7807.
Source: `zyvia-api/src/middleware/error-handler.ts`

```typescript
interface ProblemDetail {
  type: string;      // Error type URI
  title: string;     // Short human-readable summary
  status: number;    // HTTP status code
  detail: string;    // Specific error message — DISPLAY this to the user
  instance: string;  // Request path
}
```

---

## Request Payload Types

### LoginRequest (for planned `POST /v1/auth`)

```typescript
interface LoginRequest {
  email: string;
  password: string;
}
```

### UploadRecordRequest (multipart/form-data)

```typescript
// Sent as FormData — not JSON
interface UploadRecordFields {
  patient_id: string;       // UUID — patient's sub claim
  record_type_id: string;   // UUID of selected RecordType
  file: File;               // application/pdf | image/jpeg | image/png | application/dicom
                            // Max size: 50 MB (50 * 1024 * 1024 bytes)
}
```

### CreateRecordTypeRequest

```typescript
interface CreateRecordTypeRequest {
  name: string;         // 1–255 chars; MUST be unique
  description?: string; // 0–1000 chars; optional
}
```

### UpdateRecordTypeRequest

```typescript
interface UpdateRecordTypeRequest {
  description?: string;  // 0–1000 chars
  is_active?: boolean;   // Toggle active/inactive status
}
// Note: name is NOT patchable — only description and is_active
```

---

## Client-Side State Model

These shapes exist only in the React application; never sent to or stored
in the API.

### SessionState (AuthContext)

```typescript
interface SessionState {
  user: AuthUser | null;    // null = unauthenticated
  token: string | null;     // Raw JWT; in-memory only (Principle VI)
  isLoading: boolean;       // true while verifying token on app load
}
```

### UploadState (local to UploadForm component)

```typescript
type UploadStatus = 'idle' | 'validating' | 'uploading' | 'success' | 'error';

interface UploadState {
  status: UploadStatus;
  progressPercent: number;  // 0–100 during upload
  errorMessage: string | null;
  successRecordId: string | null;
}
```

---

## File Upload Constraints (from zyvia-api source)

| Constraint | Value |
|------------|-------|
| Max file size | 50 MB (52,428,800 bytes) |
| Allowed MIME types | `application/pdf`, `image/jpeg`, `image/png`, `application/dicom` |
| Allowed extensions | `.pdf`, `.jpg`, `.jpeg`, `.png`, `.dcm` |
| Required form fields | `patient_id` (UUID), `record_type_id` (UUID), `file` |
| Optional header | `Idempotency-Key` (string) |

---

## Access Control Matrix

| Action | patient | provider | administrator |
|--------|---------|----------|---------------|
| `GET /v1/records` (own records) | ✅ | ✅ (any patient) | ❌ 403 |
| `GET /v1/records/:id` | ✅ (own) | ✅ | ❌ 403 |
| `POST /v1/upload` | ❌ | ✅ | ❌ |
| `GET /v1/record-types` (active only) | ✅ | ✅ | ✅ |
| `GET /v1/record-types?include_inactive=true` | ❌ | ❌ | ✅ |
| `POST /v1/record-types` | ❌ | ❌ | ✅ |
| `PATCH /v1/record-types/:id` | ❌ | ❌ | ✅ |
