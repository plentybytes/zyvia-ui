import { apiFetch } from './client';
import type { RecordType, CreateRecordTypeRequest, UpdateRecordTypeRequest } from '../types/api';

export interface ListRecordTypesResult {
  data: RecordType[];
}

export async function listRecordTypes(includeInactive = false): Promise<ListRecordTypesResult> {
  const qs = includeInactive ? '?include_inactive=true' : '';
  return apiFetch<ListRecordTypesResult>(`/record-types${qs}`);
}

export async function createRecordType(body: CreateRecordTypeRequest): Promise<RecordType> {
  return apiFetch<RecordType>('/record-types', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function updateRecordType(
  id: string,
  body: UpdateRecordTypeRequest,
): Promise<RecordType> {
  return apiFetch<RecordType>(`/record-types/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}
