import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../../src/context/AuthContext';
import { LoginPage } from '../../src/pages/LoginPage';
import { axe } from 'jest-axe';

function makeToken(payload: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const body = btoa(JSON.stringify(payload));
  return `${header}.${body}.sig`;
}

function renderLogin(initialEntry = '/login') {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/records" element={<div>Records Home</div>} />
            <Route path="/record-types" element={<div>Record Types Home</div>} />
          </Routes>
        </AuthProvider>
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

describe('LoginPage', () => {
  it('renders a token input and submit button', () => {
    renderLogin();
    expect(screen.getByLabelText(/token/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  it('redirects patient to /records after valid login', async () => {
    renderLogin();
    const patientToken = makeToken({ sub: 'patient-001', role: 'patient' });
    fireEvent.change(screen.getByLabelText(/token/i), { target: { value: patientToken } });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
    await waitFor(() => {
      expect(screen.getByText('Records Home')).toBeInTheDocument();
    });
  });

  it('redirects administrator to /record-types after valid login', async () => {
    renderLogin();
    const adminToken = makeToken({ sub: 'admin-001', role: 'administrator' });
    fireEvent.change(screen.getByLabelText(/token/i), { target: { value: adminToken } });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
    await waitFor(() => {
      expect(screen.getByText('Record Types Home')).toBeInTheDocument();
    });
  });

  it('shows error for invalid token', async () => {
    renderLogin();
    fireEvent.change(screen.getByLabelText(/token/i), { target: { value: 'bad-token' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });
  });

  it('passes axe accessibility audit', async () => {
    const { container } = renderLogin();
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
