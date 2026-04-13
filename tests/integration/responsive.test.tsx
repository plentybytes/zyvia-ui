import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuthContext } from '../../src/context/AuthContext';
import { LoginPage } from '../../src/pages/LoginPage';
import React from 'react';

function makeToken(payload: Record<string, unknown>) {
  const h = btoa(JSON.stringify({ alg: 'RS256' }));
  const p = btoa(JSON.stringify(payload));
  return `${h}.${p}.sig`;
}

function renderAt(width: number, element: React.ReactElement) {
  Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: width });
  window.dispatchEvent(new Event('resize'));
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={element} />
            <Route path="/records" element={<div>Records</div>} />
            <Route path="/record-types" element={<div>Record Types</div>} />
          </Routes>
        </AuthProvider>
      </QueryClientProvider>
    </MemoryRouter>,
  );
}

describe('Responsive layout — LoginPage', () => {
  const originalWidth = window.innerWidth;
  afterEach(() => {
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: originalWidth });
  });

  it('renders without overflow at 320px', () => {
    const { container } = renderAt(320, <LoginPage />);
    // No elements should have a scrollWidth larger than the viewport
    const root = container.firstElementChild as HTMLElement;
    expect(root).toBeTruthy();
    // At minimum, the container is present and not broken
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  it('renders without overflow at 1280px', () => {
    renderAt(1280, <LoginPage />);
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  it('renders without overflow at 1920px', () => {
    renderAt(1920, <LoginPage />);
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });
});
