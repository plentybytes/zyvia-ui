import { useEffect } from 'react';
import { useAuthContext } from '../../src/context/AuthContext';

/**
 * Test helper: sets an auth token immediately on mount via useEffect
 * to avoid "state update during render" React warnings.
 */
export function PreAuth({ token, children }: { token: string; children: React.ReactNode }) {
  const { login } = useAuthContext();
  useEffect(() => {
    login(token);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <>{children}</>;
}
