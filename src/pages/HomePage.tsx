import { useAuth } from '../hooks/useAuth';
import { PatientDashboard } from '../components/common/PatientDashboard';
import { RecordsPage } from './RecordsPage';

export function HomePage() {
  const { user } = useAuth();

  if (!user) return null;

  if (user.role === 'patient') {
    return <PatientDashboard />;
  }

  // For provider and admin, show records (though admin can't access)
  return <RecordsPage />;
}
