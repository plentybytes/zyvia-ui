import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useUpload } from '../../src/hooks/useUpload';
import { createWrapper } from '../helpers/wrapper';
import { ALLOWED_MIME_TYPES, MAX_FILE_SIZE_BYTES } from '../../src/types/api';

function makeFile(name: string, type: string, size = 1024): File {
  const blob = new Blob([new Uint8Array(size)], { type });
  return new File([blob], name, { type });
}

describe('useUpload', () => {
  it('starts in idle state', () => {
    const { result } = renderHook(() => useUpload(), { wrapper: createWrapper() });
    expect(result.current.state.status).toBe('idle');
  });

  it('rejects file with unsupported MIME type', async () => {
    const { result } = renderHook(() => useUpload(), { wrapper: createWrapper() });
    const badFile = makeFile('test.txt', 'text/plain');
    await act(async () => {
      await result.current.validate({ patient_id: 'p1', record_type_id: 'rt1', file: badFile });
    });
    expect(result.current.state.status).toBe('error');
    expect(result.current.state.errorMessage).toMatch(/unsupported/i);
  });

  it('rejects file exceeding 50 MB', async () => {
    const { result } = renderHook(() => useUpload(), { wrapper: createWrapper() });
    const bigFile = makeFile('big.pdf', 'application/pdf', MAX_FILE_SIZE_BYTES + 1);
    await act(async () => {
      await result.current.validate({ patient_id: 'p1', record_type_id: 'rt1', file: bigFile });
    });
    expect(result.current.state.status).toBe('error');
    expect(result.current.state.errorMessage).toMatch(/50 MB/);
  });

  it('accepts a valid PDF file', async () => {
    const { result } = renderHook(() => useUpload(), { wrapper: createWrapper() });
    const goodFile = makeFile('report.pdf', 'application/pdf');
    await act(async () => {
      await result.current.validate({ patient_id: 'p1', record_type_id: 'rt1', file: goodFile });
    });
    expect(result.current.state.status).not.toBe('error');
  });

  it('accepts all allowed MIME types', async () => {
    for (const mime of ALLOWED_MIME_TYPES) {
      const { result } = renderHook(() => useUpload(), { wrapper: createWrapper() });
      const file = makeFile('file', mime);
      await act(async () => {
        await result.current.validate({ patient_id: 'p1', record_type_id: 'rt1', file });
      });
      expect(result.current.state.status).not.toBe('error');
    }
  });

  it('reset returns to idle state', async () => {
    const { result } = renderHook(() => useUpload(), { wrapper: createWrapper() });
    const badFile = makeFile('test.txt', 'text/plain');
    await act(async () => {
      await result.current.validate({ patient_id: 'p1', record_type_id: 'rt1', file: badFile });
    });
    expect(result.current.state.status).toBe('error');
    act(() => result.current.reset());
    expect(result.current.state.status).toBe('idle');
  });
});
