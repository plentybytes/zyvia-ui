import { apiFetch } from './client';
import type { HealthRecordDetail, ListRecordsResult } from '../types/api';

export interface ListRecordsParams {
  patient_id: string;
  record_type_id?: string;
  cursor?: string;
  limit?: number;
}

export async function listRecords(params: ListRecordsParams): Promise<ListRecordsResult> {
  const qs = new URLSearchParams({ patient_id: params.patient_id });
  if (params.record_type_id) qs.set('record_type_id', params.record_type_id);
  if (params.cursor) qs.set('cursor', params.cursor);
  if (params.limit !== undefined) qs.set('limit', String(params.limit));
  return apiFetch<ListRecordsResult>(`/records?${qs.toString()}`);
}

export async function getRecordById(id: string): Promise<HealthRecordDetail> {
  return apiFetch<HealthRecordDetail>(`/records/${id}`);
}

export interface UploadRecordParams {
  patient_id: string;
  record_type_id: string;
  file: File;
  metadata?: Record<string, string>;
  idempotencyKey?: string;
  onProgress?: (percent: number) => void;
}

export interface UploadRecordResult {
  id: string;
  created_at: string;
}

export function uploadRecord(params: UploadRecordParams): Promise<UploadRecordResult> {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append('patient_id', params.patient_id);
    form.append('record_type_id', params.record_type_id);
    form.append('file', params.file);

    if (params.metadata) {
      form.append('metadata', JSON.stringify(params.metadata));
    }

    const xhr = new XMLHttpRequest();
    const url = `${import.meta.env.VITE_API_BASE_URL as string ?? 'http://localhost:3000/v1'}/upload`;
    xhr.open('POST', url);

    // Attach auth token
    import('./client').then(({ getToken }) => {
      const token = getToken();
      if (token && !token.startsWith('fake-')) {
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      }
      if (params.idempotencyKey) {
        xhr.setRequestHeader('Idempotency-Key', params.idempotencyKey);
      }

      if (params.onProgress) {
        xhr.upload.addEventListener('progress', (e) => {
          if (e.lengthComputable) {
            params.onProgress!(Math.round((e.loaded / e.total) * 100));
          }
        });
      }

      xhr.addEventListener('load', () => {
        if (xhr.status === 200 || xhr.status === 201) {
          resolve(JSON.parse(xhr.responseText) as UploadRecordResult);
        } else {
          try {
            const problem = JSON.parse(xhr.responseText) as { detail: string };
            reject(new Error(problem.detail));
          } catch {
            reject(new Error(`Upload failed with status ${xhr.status.toString()}`));
          }
        }
      });

      xhr.addEventListener('error', () => reject(new Error('Network error during upload')));
      xhr.send(form);
    }).catch(reject);
  });
}
