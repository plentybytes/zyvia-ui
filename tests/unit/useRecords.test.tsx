import { describe, it, expect } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { useRecordsList } from '../../src/hooks/useRecords';
import { createWrapper } from '../helpers/wrapper';
import { setToken } from '../../src/api/client';

const PATIENT_TOKEN = (() => {
  const h = btoa(JSON.stringify({ alg: 'RS256' }));
  const p = btoa(JSON.stringify({ sub: '00000000-0000-0000-0000-000000000001', role: 'patient' }));
  return `${h}.${p}.sig`;
})();

describe('useRecordsList', () => {
  beforeEach(() => setToken(PATIENT_TOKEN));
  afterEach(() => setToken(null));

  it('fetches records for the given patient_id', async () => {
    const { result } = renderHook(
      () => useRecordsList({ patient_id: '00000000-0000-0000-0000-000000000001' }),
      { wrapper: createWrapper() },
    );
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.pages[0].data).toHaveLength(1);
  });

  it('returns has_more and next_cursor from first page', async () => {
    const { result } = renderHook(
      () => useRecordsList({ patient_id: '00000000-0000-0000-0000-000000000001' }),
      { wrapper: createWrapper() },
    );
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.pages[0].has_more).toBe(false);
    expect(result.current.data?.pages[0].next_cursor).toBeNull();
  });
});
