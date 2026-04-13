import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { setToken } from '../api/client';
import type { AuthUser, SessionState } from '../types/api';

interface AuthContextValue extends SessionState {
  login: (token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function decodeJwtPayload(token: string): AuthUser | null {
  if (token.startsWith('fake-')) {
    const parts = token.split('-');
    if (parts.length >= 3) {
      const role = parts[1] as AuthUser['role'];
      const sub = parts.slice(2).join('-');
      if (['patient', 'provider', 'administrator'].includes(role)) {
        return { sub, role };
      }
    }
    return null;
  }
  try {
    const [, payload] = token.split('.');
    if (!payload) return null;
    const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))) as unknown;
    if (
      typeof decoded === 'object' &&
      decoded !== null &&
      'sub' in decoded &&
      'role' in decoded &&
      typeof (decoded as Record<string, unknown>).sub === 'string' &&
      typeof (decoded as Record<string, unknown>).role === 'string'
    ) {
      return {
        sub: (decoded as { sub: string }).sub,
        role: (decoded as { role: AuthUser['role'] }).role,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function AuthProvider({
  children,
  initialToken,
}: {
  children: ReactNode;
  initialToken?: string;
}) {
  const [state, setState] = useState<SessionState>(() => {
    if (initialToken) {
      const user = decodeJwtPayload(initialToken);
      if (user) {
        setToken(initialToken);
        return { user, token: initialToken, isLoading: false };
      }
    }
    return { user: null, token: null, isLoading: false };
  });

  const login = useCallback((token: string) => {
    const user = decodeJwtPayload(token);
    if (!user) return;
    setToken(token);
    setState({ user, token, isLoading: false });
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setState({ user: null, token: null, isLoading: false });
  }, []);

  // Global 401 interceptor — redirect to logout on expired session
  useEffect(() => {
    const handler = () => {
      logout();
    };
    window.addEventListener('auth:unauthorized', handler);
    return () => window.removeEventListener('auth:unauthorized', handler);
  }, [logout]);

  const value = useMemo(
    () => ({ ...state, login, logout }),
    [state, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext must be used inside <AuthProvider>');
  return ctx;
}
