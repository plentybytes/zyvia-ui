import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../../src/context/AuthContext';
import { ProtectedRoute } from '../../src/router/ProtectedRoute';

function makeToken(payload: Record<string, unknown>): string {
  const h = btoa(JSON.stringify({ alg: 'RS256' }));
  const p = btoa(JSON.stringify(payload));
  return `${h}.${p}.sig`;
}

function setup(initialEntry: string, token?: string, requiredRole?: string) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider initialToken={token}>
          <Routes>
            <Route path="/login" element={<div>Login Page</div>} />
            <Route
              path="/protected"
              element={
                <ProtectedRoute requiredRole={requiredRole as never}>
                  <div>Protected Content</div>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

describe('ProtectedRoute', () => {
  it('redirects unauthenticated user to /login', () => {
    setup('/protected');
    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  it('renders content for authenticated user without role requirement', async () => {
    const token = makeToken({ sub: 'user-1', role: 'patient' });
    setup('/protected', token);
    await waitFor(() => {
      expect(screen.getByText('Protected Content')).toBeInTheDocument();
    });
  });

  it('shows access denied for wrong role', async () => {
    const patientToken = makeToken({ sub: 'patient-001', role: 'patient' });
    setup('/protected', patientToken, 'administrator');
    await waitFor(() => {
      expect(screen.getByText(/access denied/i)).toBeInTheDocument();
    });
  });
});
