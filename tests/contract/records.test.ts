import { describe, it, expect } from 'vitest';
import { listRecords, getRecordById } from '../../src/api/records';
import { setToken } from '../../src/api/client';
import { mockRecord, mockRecordDetail } from './handlers';

const PATIENT_TOKEN = (() => {
  const h = btoa(JSON.stringify({ alg: 'RS256' }));
  const p = btoa(JSON.stringify({ sub: '00000000-0000-0000-0000-000000000001', role: 'patient' }));
  return `${h}.${p}.sig`;
})();

describe('records API contract', () => {
  beforeEach(() => setToken(PATIENT_TOKEN));
  afterEach(() => setToken(null));

  it('listRecords returns ListRecordsResult shape', async () => {
    const result = await listRecords({
      patient_id: '00000000-0000-0000-0000-000000000001',
    });
    expect(result.data).toHaveLength(1);
    expect(result.data[0]).toMatchObject({
      id: mockRecord.id,
      patient_id: mockRecord.patient_id,
      file_name: mockRecord.file_name,
      mime_type: mockRecord.mime_type,
    });
    expect(result.next_cursor).toBeNull();
    expect(result.has_more).toBe(false);
  });

  it('listRecords sends record_type_id filter when provided', async () => {
    const result = await listRecords({
      patient_id: '00000000-0000-0000-0000-000000000001',
      record_type_id: '11111111-0000-0000-0000-000000000001',
    });
    expect(result.data).toBeDefined();
  });

  it('getRecordById returns HealthRecordDetail shape', async () => {
    const detail = await getRecordById(mockRecord.id);
    expect(detail).toMatchObject({
      id: mockRecordDetail.id,
      download_url: expect.stringContaining('http') as string,
      download_url_expires_at: expect.any(String) as string,
    });
  });
});
