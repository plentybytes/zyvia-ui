# Consumed API Contracts: zyvia-api

**Feature**: 001-health-records-web-ui
**Date**: 2026-04-03
**API base URL**: `http://localhost:3000/v1` (dev) | `TODO(API_BASE_URL)` (prod)
**OpenAPI docs** (dev only): `http://localhost:3000/v1/docs`
**Auth scheme**: `Authorization: Bearer <JWT RS256>`

All endpoints below are consumed by the UI. Each is verified via contract
tests in `tests/contract/`. Tests MUST be written before implementation
(Principle IV).

---

## Authentication

### POST /v1/auth ⚠️ PENDING — not yet implemented in zyvia-api

**Status**: External dependency (see research.md Decision 5). Build the UI
form and unit tests independently; integration tests block on this endpoint.

**Request**:
```
POST /v1/auth
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "..."
}
```

**Success** `200 OK`:
```json
{
  "token": "<JWT RS256>"
}
```
*The API MUST also set `Set-Cookie: token=<JWT>; HttpOnly; SameSite=Strict`
or the UI BFF handles cookie setting.*

**Error** `401 Unauthorized` (invalid credentials):
```json
{
  "type": "...",
  "title": "Unauthorized",
  "status": 401,
  "detail": "Invalid email or password",
  "instance": "/v1/auth"
}
```

---

## Health / Readiness

### GET /v1/health

No auth required. Used by the UI to show a backend-unavailable banner.

**Success** `200 OK`:
```json
{ "status": "ok", "version": "1.0.0" }
```

### GET /v1/ready

No auth required. Used during local dev environment verification.

**Success** `200 OK`:
```json
{ "status": "ok" }
```

**Error** `503 Service Unavailable` (DB or object store unreachable):
```json
{
  "type": "...",
  "title": "Service Unavailable",
  "status": 503,
  "detail": "Service dependencies unavailable: database unreachable",
  "instance": "/v1/ready"
}
```

---

## Records

### GET /v1/records

Auth: required. List health records for a patient (cursor-paginated).

**Query parameters**:
| Param | Type | Required | Notes |
|-------|------|----------|-------|
| `patient_id` | UUID string | Yes | For `patient` role: MUST equal `token.sub` |
| `record_type_id` | UUID string | No | Filter by record type |
| `cursor` | string | No | Opaque cursor from `next_cursor`; MUST NOT be decoded |
| `limit` | integer 1–100 | No | Default 20 |

**Success** `200 OK`:
```json
{
  "data": [
    {
      "id": "uuid",
      "patient_id": "uuid",
      "record_type": {
        "id": "uuid",
        "name": "Blood Test",
        "description": null,
        "is_active": true,
        "created_at": "2026-04-03T00:00:00.000Z",
        "updated_at": "2026-04-03T00:00:00.000Z"
      },
      "file_name": "results.pdf",
      "file_size_bytes": 102400,
      "mime_type": "application/pdf",
      "created_at": "2026-04-03T00:00:00.000Z"
    }
  ],
  "next_cursor": "eyJjcmVhdGVkX2F0IjoiMjAyNi0wNC0wMyIsImlkIjoiYWJjIn0",
  "has_more": true
}
```

**Error** `422` (missing/invalid `patient_id`), `403` (patient accessing another's records).

---

### GET /v1/records/:id

Auth: required. Get full detail of a single health record including presigned
download URL.

**Important**: `administrator` role receives `403` — do NOT show this route
to admin users.

**Path param**: `id` — UUID

**Success** `200 OK`:
```json
{
  "id": "uuid",
  "patient_id": "uuid",
  "record_type": { "...": "..." },
  "file_name": "xray.dcm",
  "file_size_bytes": 5242880,
  "mime_type": "application/dicom",
  "created_at": "2026-04-03T00:00:00.000Z",
  "download_url": "https://s3.example.com/...?presigned-params",
  "download_url_expires_at": "2026-04-03T01:00:00.000Z"
}
```

**Error** `404` (record not found), `403` (access denied or administrator).

---

### POST /v1/upload

Auth: required (`provider` only — UI MUST hide for other roles).

**Request**: `multipart/form-data`
| Field | Type | Required |
|-------|------|----------|
| `patient_id` | UUID string | Yes |
| `record_type_id` | UUID string | Yes |
| `file` | Binary | Yes — PDF/JPEG/PNG/DICOM, max 50 MB |

**Optional header**: `Idempotency-Key: <uuid>` — prevents duplicate uploads on retry.

**Success** `201 Created` (or `200` on idempotent duplicate):
```json
{ "id": "uuid", "created_at": "2026-04-03T00:00:00.000Z" }
```

**Errors**:
- `422` — missing fields, unsupported MIME type, invalid UUID
- `413` — file exceeds 50 MB
- `503` — object store unavailable

---

## Record Types

### GET /v1/record-types

Auth: required. List record types. `include_inactive=true` requires
`administrator` role.

**Query parameters**:
| Param | Value | Notes |
|-------|-------|-------|
| `include_inactive` | `true` / `false` | Default false; admin only for `true` |

**Success** `200 OK`:
```json
{
  "data": [
    {
      "id": "uuid",
      "name": "Blood Test",
      "description": "Complete blood count and metabolic panel",
      "is_active": true,
      "created_at": "2026-04-03T00:00:00.000Z",
      "updated_at": "2026-04-03T00:00:00.000Z"
    }
  ]
}
```

---

### POST /v1/record-types

Auth: `administrator` only.

**Request**:
```json
{
  "name": "MRI Scan",
  "description": "Magnetic resonance imaging results"
}
```
- `name`: 1–255 chars, MUST be unique
- `description`: optional, max 1000 chars

**Success** `201 Created` — returns full `RecordType` object.

**Error** `422` (validation), `409` (duplicate name).

---

### PATCH /v1/record-types/:id

Auth: `administrator` only.

**Request** (all fields optional, at least one required):
```json
{
  "description": "Updated description",
  "is_active": false
}
```
- `name` is NOT patchable via this endpoint.

**Success** `200 OK` — returns updated `RecordType` object.

**Error** `404` (not found), `422` (validation).

---

## Common Error Pattern

All errors follow RFC 7807. The UI MUST display `detail` to the user, never
`type` or raw status codes.

```json
{
  "type": "https://zyvia.api/errors/<slug>",
  "title": "<short summary>",
  "status": <http-status>,
  "detail": "<user-readable message>",
  "instance": "<request-path>"
}
```

### HTTP status codes the UI MUST handle explicitly

| Status | Meaning | UI behaviour |
|--------|---------|--------------|
| 200 | OK | Render response |
| 201 | Created | Show success state |
| 401 | Unauthenticated | Redirect to login |
| 403 | Forbidden | Show access-denied message; do NOT redirect |
| 404 | Not found | Show not-found state |
| 409 | Conflict (duplicate) | Show specific field-level error |
| 413 | Payload too large | Show file-size error before retry |
| 422 | Validation error | Show `detail` inline near the relevant field |
| 503 | Service unavailable | Show backend-unavailable banner |
| 5xx (other) | Unexpected server error | Show generic error message |
