import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { useRecordTypes, useCreateRecordType, useUpdateRecordType } from '../../src/hooks/useRecordTypes';
import { createWrapper } from '../helpers/wrapper';
import { setToken } from '../../src/api/client';
import { mockRecordType } from '../contract/handlers';

function makeToken(payload: Record<string, unknown>) {
  const h = btoa(JSON.stringify({ alg: 'RS256' }));
  const p = btoa(JSON.stringify(payload));
  return `${h}.${p}.sig`;
}

const ADMIN_TOKEN = makeToken({ sub: 'admin-001', role: 'administrator' });

describe('useRecordTypes', () => {
  beforeEach(() => setToken(ADMIN_TOKEN));
  afterEach(() => setToken(null));

  it('fetches the list of record types', async () => {
    const { result } = renderHook(() => useRecordTypes(), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.data).toHaveLength(1);
    expect(result.current.data?.data[0].name).toBe('Blood Test');
  });

  it('useCreateRecordType mutation returns the new type', async () => {
    const { result } = renderHook(() => useCreateRecordType(), {
      wrapper: createWrapper(),
    });
    let created: unknown;
    await act(async () => {
      created = await result.current.mutateAsync({ name: 'MRI Scan' });
    });
    expect((created as { name: string }).name).toBe('MRI Scan');
  });

  it('useUpdateRecordType mutation returns the updated type', async () => {
    const { result } = renderHook(() => useUpdateRecordType(), {
      wrapper: createWrapper(),
    });
    let updated: unknown;
    await act(async () => {
      updated = await result.current.mutateAsync({
        id: mockRecordType.id,
        body: { is_active: false },
      });
    });
    expect((updated as { id: string }).id).toBe(mockRecordType.id);
  });
});
