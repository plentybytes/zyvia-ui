import { Navigate, useLocation } from 'react-router-dom';
import type { UserRole } from '../types/api';
import { useAuthContext } from '../context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRoles?: UserRole[];
}

export function ProtectedRoute({ children, requiredRoles }: ProtectedRouteProps) {
  const { user, isLoading } = useAuthContext();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <span className="text-gray-500">Loading…</span>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRoles && !requiredRoles.includes(user.role)) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-red-600">
          Access denied. This page requires one of the following roles: <strong>{requiredRoles.join(', ')}</strong>.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
