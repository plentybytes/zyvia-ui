# Upload Health Record - Metadata Object Structure

## Updated Upload Form Fields

The upload form now sends a **structured metadata object** along with the file. Here's what gets sent in the multipart request:

### Form Fields
```
patient_id: UUID (required)
record_type_id: UUID (required)
file: File (required) - PDF/JPEG/PNG/DICOM max 50MB
metadata: JSON object (required)
  {
    notes: string (optional, empty string if not provided)
    recordDate: string (ISO date format, defaults to today)
  }
```

### Example Request Structure

```
POST /v1/upload

Form Data:
- patient_id: "0651df24-c776-4a2a-9f83-28065e21846f"
- record_type_id: "5577ad18-5167-4a43-8964-78162284cad7"
- file: [binary file data]
- metadata: "{\"notes\": \"Patient lab results\", \"recordDate\": \"2026-04-13\"}"
```

## Updated UI Form

The UploadForm now includes:

1. **Patient ID** - Auto-filled with current logged-in patient
2. **Record Type** - Dropdown to select type
3. **Document** - File upload (PDF, JPEG, PNG, DICOM)
4. **Notes** - Optional additional information (stored in metadata.notes)
5. **Record Date** - Optional date field (defaults to today if not provided)

## Data Flow

```
UploadForm (React Component)
    ↓
    Creates formData object with structured metadata
    ↓
useUpload Hook
    ↓
    Validates file type and size
    ↓
uploadRecord API Function
    ↓
    Appends metadata as JSON to FormData
    ↓
XMLHttpRequest POST to /v1/upload
    ↓
Backend receives multipart/form-data with metadata
```

## Metadata Always Sent as Object

- **Before**: Metadata was optional and only sent if notes were provided
- **After**: Metadata is ALWAYS sent as a structured Record<string, string> object

```typescript
// Type definition
metadata: Record<string, string> = {
  notes: string,
  recordDate: string
}
```

This ensures the backend always receives structured, predictable metadata.

