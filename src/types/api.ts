// All types mirror zyvia-api models exactly (Principle II — API Contract Compliance).
// Review and update whenever zyvia-api/src/models/ changes.

export type UserRole = 'patient' | 'provider' | 'administrator';

export interface AuthUser {
  sub: string;
  role: UserRole;
}

export type MimeType =
  | 'application/pdf'
  | 'image/jpeg'
  | 'image/png'
  | 'application/dicom';

export interface RecordType {
  id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface HealthRecordSummary {
  id: string;
  patient_id: string;
  record_type: RecordType;
  file_name: string;
  file_size_bytes: number;
  mime_type: MimeType;
  created_at: string;
}

export interface HealthRecordDetail extends HealthRecordSummary {
  download_url: string;
  download_url_expires_at: string;
}

export interface ListRecordsResult {
  data: HealthRecordSummary[];
  next_cursor: string | null;
  has_more: boolean;
}

export interface ProblemDetail {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance: string;
}

// Request types

export interface LoginRequest {
  email: string;
  password: string;
}

export interface CreateRecordTypeRequest {
  name: string;
  description?: string;
}

export interface UpdateRecordTypeRequest {
  description?: string;
  is_active?: boolean;
}

// Client-side state types

export interface SessionState {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
}

export type UploadStatus = 'idle' | 'validating' | 'uploading' | 'success' | 'error';

export interface UploadState {
  status: UploadStatus;
  progressPercent: number;
  errorMessage: string | null;
  successRecordId: string | null;
}

// File upload constraints (from zyvia-api/src/models/health-record.ts)
export const ALLOWED_MIME_TYPES: MimeType[] = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'application/dicom',
];

export const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB
