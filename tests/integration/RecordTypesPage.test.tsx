import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { server } from '../contract/server';
import { http, HttpResponse } from 'msw';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../../src/context/AuthContext';
import { RecordTypesPage } from '../../src/pages/RecordTypesPage';
import { PreAuth } from '../helpers/PreAuth';
import { axe } from 'jest-axe';

const BASE = 'http://localhost:3000/v1';

function makeToken(payload: Record<string, unknown>) {
  const h = btoa(JSON.stringify({ alg: 'RS256' }));
  const p = btoa(JSON.stringify(payload));
  return `${h}.${p}.sig`;
}

function renderPage(token: string) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <MemoryRouter initialEntries={['/record-types']}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <PreAuth token={token}>
            <Routes>
              <Route path="/record-types" element={<RecordTypesPage />} />
            </Routes>
          </PreAuth>
        </AuthProvider>
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

describe('RecordTypesPage', () => {
  const adminToken = makeToken({ sub: 'admin-001', role: 'administrator' });
  const patientToken = makeToken({ sub: 'patient-001', role: 'patient' });
  const providerToken = makeToken({ sub: 'provider-001', role: 'provider' });

  it('renders the record type catalogue for admin', async () => {
    renderPage(adminToken);
    await waitFor(() => {
      expect(screen.getByText('Blood Test')).toBeInTheDocument();
    });
  });

  it('shows access denied for patient role', async () => {
    renderPage(patientToken);
    await waitFor(() => {
      expect(screen.getByText(/access denied/i)).toBeInTheDocument();
    });
  });

  it('shows access denied for provider role', async () => {
    renderPage(providerToken);
    await waitFor(() => {
      expect(screen.getByText(/access denied/i)).toBeInTheDocument();
    });
  });

  it('admin can open the create modal', async () => {
    renderPage(adminToken);
    await waitFor(() => screen.getByText('Blood Test'));
    fireEvent.click(screen.getByRole('button', { name: /add record type/i }));
    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    });
  });

  it('shows inline error for duplicate name', async () => {
    server.use(
      http.post(`${BASE}/record-types`, () =>
        HttpResponse.json(
          { type: '', title: 'Conflict', status: 409, detail: 'Record type name already exists', instance: '/v1/record-types' },
          { status: 409 },
        ),
      ),
    );
    renderPage(adminToken);
    await waitFor(() => screen.getByText('Blood Test'));

    fireEvent.click(screen.getByRole('button', { name: /add record type/i }));
    await waitFor(() => screen.getByRole('dialog'));
    fireEvent.change(screen.getByLabelText(/name/i), { target: { value: 'Blood Test' } });
    fireEvent.click(screen.getByRole('button', { name: /create/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/already exists/i);
    });
  });

  it('passes axe accessibility audit', async () => {
    const { container } = renderPage(adminToken);
    await waitFor(() => screen.getByText('Blood Test'));
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
