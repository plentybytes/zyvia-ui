import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { server } from '../contract/server';
import { http, HttpResponse } from 'msw';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../../src/context/AuthContext';
import { RecordDetailPage } from '../../src/pages/RecordDetailPage';
import { mockRecord } from '../contract/handlers';
import { PreAuth } from '../helpers/PreAuth';
import { axe } from 'jest-axe';

const BASE = 'http://localhost:3000/v1';

function makeToken(payload: Record<string, unknown>): string {
  const h = btoa(JSON.stringify({ alg: 'RS256' }));
  const p = btoa(JSON.stringify(payload));
  return `${h}.${p}.sig`;
}

function renderDetail(token: string) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <MemoryRouter initialEntries={[`/records/${mockRecord.id}`]}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <PreAuth token={token}>
            <Routes>
              <Route path="/records/:id" element={<RecordDetailPage />} />
            </Routes>
          </PreAuth>
        </AuthProvider>
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

describe('RecordDetailPage', () => {
  const patientToken = makeToken({ sub: '00000000-0000-0000-0000-000000000001', role: 'patient' });

  it('renders record metadata and download button', async () => {
    renderDetail(patientToken);
    await waitFor(() => {
      expect(screen.getByText('results.pdf')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /download/i })).toBeInTheDocument();
    });
  });

  it('shows expired state when download_url_expires_at is in the past', async () => {
    server.use(
      http.get(`${BASE}/records/:id`, () =>
        HttpResponse.json({
          id: mockRecord.id,
          patient_id: mockRecord.patient_id,
          record_type: mockRecord.record_type,
          file_name: mockRecord.file_name,
          file_size_bytes: mockRecord.file_size_bytes,
          mime_type: mockRecord.mime_type,
          created_at: mockRecord.created_at,
          download_url: 'https://s3.example.com/expired',
          download_url_expires_at: new Date(Date.now() - 3600_000).toISOString(),
        }),
      ),
    );
    renderDetail(patientToken);
    await waitFor(() => {
      expect(screen.getByText(/link expired/i)).toBeInTheDocument();
    });
  });

  it('passes axe accessibility audit', async () => {
    const { container } = renderDetail(patientToken);
    await waitFor(() => screen.getByText('results.pdf'));
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
