import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './router/ProtectedRoute';
import { HealthBanner } from './components/common/HealthBanner';
import { LoginPage } from './pages/LoginPage';
import { RecordsPage } from './pages/RecordsPage';
import { RecordDetailPage } from './pages/RecordDetailPage';
import { UploadPage } from './pages/UploadPage';
import { RecordTypesPage } from './pages/RecordTypesPage';
import { HomePage } from './pages/HomePage';
import './index.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <HomePage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/records',
    element: (
      <ProtectedRoute>
        <RecordsPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/records/:id',
    element: (
      <ProtectedRoute>
        <RecordDetailPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/upload',
    element: (
      <ProtectedRoute requiredRoles={['provider', 'patient']}>
        <UploadPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/record-types',
    element: (
      <ProtectedRoute requiredRoles={['administrator', 'patient']}>
        <RecordTypesPage />
      </ProtectedRoute>
    ),
  },
]);

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('Root element not found');

createRoot(rootEl).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <HealthBanner />
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>,
);
