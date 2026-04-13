import { http, HttpResponse } from 'msw';
import type {
  HealthRecordDetail,
  HealthRecordSummary,
  ListRecordsResult,
  RecordType,
} from '../../src/types/api';

const BASE = 'http://localhost:3000/v1';

// Fixture data
export const mockRecordType: RecordType = {
  id: '11111111-0000-0000-0000-000000000001',
  name: 'Blood Test',
  description: 'Complete blood count',
  is_active: true,
  created_at: '2026-04-03T00:00:00.000Z',
  updated_at: '2026-04-03T00:00:00.000Z',
};

export const mockRecord: HealthRecordSummary = {
  id: 'aaaaaaaa-0000-0000-0000-000000000001',
  patient_id: '00000000-0000-0000-0000-000000000001',
  record_type: mockRecordType,
  file_name: 'results.pdf',
  file_size_bytes: 102400,
  mime_type: 'application/pdf',
  created_at: '2026-04-03T00:00:00.000Z',
};

export const mockRecordDetail: HealthRecordDetail = {
  ...mockRecord,
  download_url: 'https://s3.example.com/results.pdf?presigned',
  download_url_expires_at: new Date(Date.now() + 3600_000).toISOString(),
};

export const handlers = [
  // POST /v1/auth (pending zyvia-api endpoint — stubbed for dev)
  http.post(`${BASE}/auth`, () => {
    return HttpResponse.json({ token: 'mock-jwt-token' }, { status: 200 });
  }),

  // GET /v1/health
  http.get(`${BASE}/health`, () => {
    return HttpResponse.json({ status: 'ok', version: '1.0.0' });
  }),

  // GET /v1/ready
  http.get(`${BASE}/ready`, () => {
    return HttpResponse.json({ status: 'ok' });
  }),

  // GET /v1/records
  http.get(`${BASE}/records`, () => {
    const result: ListRecordsResult = {
      data: [mockRecord],
      next_cursor: null,
      has_more: false,
    };
    return HttpResponse.json(result);
  }),

  // GET /v1/records/:id
  http.get(`${BASE}/records/:id`, () => {
    return HttpResponse.json(mockRecordDetail);
  }),

  // POST /v1/upload
  http.post(`${BASE}/upload`, () => {
    return HttpResponse.json(
      { id: mockRecord.id, created_at: mockRecord.created_at },
      { status: 201 },
    );
  }),

  // GET /v1/record-types
  http.get(`${BASE}/record-types`, () => {
    return HttpResponse.json({ data: [mockRecordType] });
  }),

  // POST /v1/record-types
  http.post(`${BASE}/record-types`, async ({ request }) => {
    const body = await request.json() as { name: string; description?: string };
    const created: RecordType = {
      id: crypto.randomUUID(),
      name: body.name,
      description: body.description ?? null,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    return HttpResponse.json(created, { status: 201 });
  }),

  // PATCH /v1/record-types/:id
  http.patch(`${BASE}/record-types/:id`, async ({ params, request }) => {
    const body = await request.json() as { description?: string; is_active?: boolean };
    const updated: RecordType = {
      ...mockRecordType,
      id: params.id as string,
      description: body.description ?? mockRecordType.description,
      is_active: body.is_active ?? mockRecordType.is_active,
      updated_at: new Date().toISOString(),
    };
    return HttpResponse.json(updated);
  }),
];
