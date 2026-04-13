import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { server } from './server';
import { http, HttpResponse } from 'msw';
import { listRecordTypes, createRecordType, updateRecordType } from '../../src/api/record-types';
import { setToken } from '../../src/api/client';
import { mockRecordType } from './handlers';

const BASE = 'http://localhost:3000/v1';

function makeToken(payload: Record<string, unknown>) {
  const h = btoa(JSON.stringify({ alg: 'RS256' }));
  const p = btoa(JSON.stringify(payload));
  return `${h}.${p}.sig`;
}

const ADMIN_TOKEN = makeToken({ sub: 'admin-001', role: 'administrator' });
const PATIENT_TOKEN = makeToken({ sub: 'patient-001', role: 'patient' });

describe('record-types API contract', () => {
  beforeEach(() => setToken(ADMIN_TOKEN));
  afterEach(() => setToken(null));

  it('listRecordTypes returns { data: RecordType[] } shape', async () => {
    const result = await listRecordTypes();
    expect(result.data).toHaveLength(1);
    expect(result.data[0]).toMatchObject({
      id: mockRecordType.id,
      name: mockRecordType.name,
      is_active: true,
    });
  });

  it('listRecordTypes sends include_inactive=true when requested', async () => {
    let capturedUrl = '';
    server.use(
      http.get(`${BASE}/record-types`, ({ request }) => {
        capturedUrl = request.url;
        return HttpResponse.json({ data: [mockRecordType] });
      }),
    );
    await listRecordTypes(true);
    expect(capturedUrl).toContain('include_inactive=true');
  });

  it('returns 403 when non-admin requests include_inactive', async () => {
    setToken(PATIENT_TOKEN);
    server.use(
      http.get(`${BASE}/record-types`, () =>
        HttpResponse.json(
          { type: '', title: 'Forbidden', status: 403, detail: 'Administrator role required', instance: '/v1/record-types' },
          { status: 403 },
        ),
      ),
    );
    await expect(listRecordTypes(true)).rejects.toThrow('Administrator role required');
  });

  it('createRecordType sends correct body and returns RecordType', async () => {
    const created = await createRecordType({ name: 'X-Ray', description: 'Radiograph' });
    expect(created.name).toBe('X-Ray');
    expect(created.id).toBeDefined();
    expect(created.is_active).toBe(true);
  });

  it('createRecordType throws on duplicate name', async () => {
    server.use(
      http.post(`${BASE}/record-types`, () =>
        HttpResponse.json(
          { type: '', title: 'Conflict', status: 409, detail: 'Record type name already exists', instance: '/v1/record-types' },
          { status: 409 },
        ),
      ),
    );
    await expect(createRecordType({ name: 'Blood Test' })).rejects.toThrow(
      'Record type name already exists',
    );
  });

  it('updateRecordType sends only description and is_active (not name)', async () => {
    let capturedBody: Record<string, unknown> = {};
    server.use(
      http.patch(`${BASE}/record-types/:id`, async ({ request }) => {
        capturedBody = await request.json() as Record<string, unknown>;
        return HttpResponse.json({ ...mockRecordType, is_active: false });
      }),
    );
    await updateRecordType(mockRecordType.id, { is_active: false });
    expect(capturedBody).not.toHaveProperty('name');
    expect(capturedBody).toHaveProperty('is_active', false);
  });

  it('updateRecordType returns updated RecordType', async () => {
    const updated = await updateRecordType(mockRecordType.id, {
      description: 'Updated desc',
      is_active: false,
    });
    expect(updated.id).toBe(mockRecordType.id);
  });
});
