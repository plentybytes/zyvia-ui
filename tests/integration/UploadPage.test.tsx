import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../../src/context/AuthContext';
import { UploadPage } from '../../src/pages/UploadPage';
import { axe } from 'jest-axe';

function makeToken(payload: Record<string, unknown>): string {
  const h = btoa(JSON.stringify({ alg: 'RS256' }));
  const p = btoa(JSON.stringify(payload));
  return `${h}.${p}.sig`;
}

function renderUploadPage(token: string) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <MemoryRouter initialEntries={['/upload']}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider initialToken={token}>
          <Routes>
            <Route path="/upload" element={<UploadPage />} />
          </Routes>
        </AuthProvider>
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

describe('UploadPage', () => {
  const providerToken = makeToken({ sub: 'provider-001', role: 'provider' });
  const patientToken = makeToken({ sub: 'patient-001', role: 'patient' });
  const adminToken = makeToken({ sub: 'admin-001', role: 'administrator' });

  it('renders upload form for provider', async () => {
    renderUploadPage(providerToken);
    await waitFor(() => {
      expect(screen.getByRole('form', { name: /upload health record/i })).toBeInTheDocument();
    });
  });

  it('shows access denied for patient role', async () => {
    renderUploadPage(patientToken);
    await waitFor(() => {
      expect(screen.getByText(/access denied/i)).toBeInTheDocument();
    });
  });

  it('shows access denied for administrator role', async () => {
    renderUploadPage(adminToken);
    await waitFor(() => {
      expect(screen.getByText(/access denied/i)).toBeInTheDocument();
    });
  });

  it('shows validation error for unsupported file type', async () => {
    const { container } = renderUploadPage(providerToken);
    await waitFor(() => screen.getByRole('form', { name: /upload health record/i }));
    // Wait for record types to load and select one
    await waitFor(() => screen.getByRole('option', { name: 'Blood Test' }));
    fireEvent.change(screen.getByLabelText(/record type/i), {
      target: { value: '11111111-0000-0000-0000-000000000001' },
    });
    // Attach unsupported file via hidden input
    // fireEvent.change cannot set read-only `files` on a real <input type="file">;
    // use Object.defineProperty so the onChange handler receives the file.
    const file = new File(['content'], 'test.txt', { type: 'text/plain' });
    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    Object.defineProperty(fileInput, 'files', { value: [file], configurable: true });
    fireEvent.change(fileInput);

    // Submit — button should now be enabled (file + patientId from user.sub + recordTypeId all set)
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /upload record/i })).not.toBeDisabled(),
    );
    fireEvent.click(screen.getByRole('button', { name: /upload record/i }));
    await waitFor(() => {
      // ErrorBanner + FileInput inline error both have role="alert"; just assert at least one
      expect(screen.getAllByRole('alert').length).toBeGreaterThan(0);
    });
  });

  it('passes axe accessibility audit', async () => {
    const { container } = renderUploadPage(providerToken);
    await waitFor(() => screen.getByRole('form', { name: /upload health record/i }));
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
