import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAuth } from '../../src/hooks/useAuth';
import { createWrapper } from '../helpers/wrapper';

// Build a minimal JWT with the given payload (unsigned — valid for decode only)
function makeToken(payload: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const body = btoa(JSON.stringify(payload));
  return `${header}.${body}.sig`;
}

describe('useAuth', () => {
  const patientToken = makeToken({ sub: 'patient-001', role: 'patient' });
  const providerToken = makeToken({ sub: 'provider-001', role: 'provider' });
  const adminToken = makeToken({ sub: 'admin-001', role: 'administrator' });

  beforeEach(() => {
    // Reset state between tests
  });

  it('starts unauthenticated', () => {
    const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });
    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });

  it('login sets user from token payload', () => {
    const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });
    act(() => result.current.login(patientToken));
    expect(result.current.user).toEqual({ sub: 'patient-001', role: 'patient' });
    expect(result.current.isAuthenticated).toBe(true);
  });

  it('login stores provider token', () => {
    const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });
    act(() => result.current.login(providerToken));
    expect(result.current.user?.role).toBe('provider');
  });

  it('login stores administrator token', () => {
    const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });
    act(() => result.current.login(adminToken));
    expect(result.current.user?.role).toBe('administrator');
  });

  it('logout clears user and token', () => {
    const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });
    act(() => result.current.login(patientToken));
    act(() => result.current.logout());
    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });

  it('does not authenticate with an invalid token', () => {
    const { result } = renderHook(() => useAuth(), { wrapper: createWrapper() });
    act(() => result.current.login('not-a-jwt'));
    expect(result.current.user).toBeNull();
  });
});
