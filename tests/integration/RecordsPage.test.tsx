import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { server } from '../contract/server';
import { http, HttpResponse } from 'msw';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../../src/context/AuthContext';
import { RecordsPage } from '../../src/pages/RecordsPage';
import { PreAuth } from '../helpers/PreAuth';
import { axe } from 'jest-axe';

const BASE = 'http://localhost:3000/v1';

function makeToken(payload: Record<string, unknown>): string {
  const h = btoa(JSON.stringify({ alg: 'RS256' }));
  const p = btoa(JSON.stringify(payload));
  return `${h}.${p}.sig`;
}

function renderRecordsPage(token: string) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <MemoryRouter initialEntries={['/records']}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <PreAuth token={token}>
            <Routes>
              <Route path="/records" element={<RecordsPage />} />
            </Routes>
          </PreAuth>
        </AuthProvider>
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

describe('RecordsPage', () => {
  const patientToken = makeToken({ sub: '00000000-0000-0000-0000-000000000001', role: 'patient' });
  const adminToken = makeToken({ sub: 'admin-001', role: 'administrator' });

  it('renders the records list for a patient', async () => {
    renderRecordsPage(patientToken);
    await waitFor(() => {
      expect(screen.getByText('results.pdf')).toBeInTheDocument();
    });
  });

  it('shows empty state when no records returned', async () => {
    server.use(
      http.get(`${BASE}/records`, () =>
        HttpResponse.json({ data: [], next_cursor: null, has_more: false }),
      ),
    );
    renderRecordsPage(patientToken);
    await waitFor(() => {
      expect(screen.getByText(/no records/i)).toBeInTheDocument();
    });
  });

  it('shows access denied for administrator role', async () => {
    renderRecordsPage(adminToken);
    await waitFor(() => {
      expect(screen.getByText(/administrators cannot access/i)).toBeInTheDocument();
    });
  });

  it('passes axe accessibility audit', async () => {
    const { container } = renderRecordsPage(patientToken);
    await waitFor(() => screen.getByText('results.pdf'));
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
