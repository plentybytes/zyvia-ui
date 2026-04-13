import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Button } from './Button';

export function Nav() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  if (!user) return null;

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <h1 className="text-xl font-semibold text-gray-900">Zyvia Health Records</h1>
          <div className="flex gap-4">
            <Link
              to="/records"
              className="text-gray-600 hover:text-gray-900 transition-colors"
            >
              My Records
            </Link>
            <Link
              to="/upload"
              className="text-gray-600 hover:text-gray-900 transition-colors"
            >
              Upload Document
            </Link>
            <Link
              to="/record-types"
              className="text-gray-600 hover:text-gray-900 transition-colors"
            >
              Record Types
            </Link>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">
            Logged in as {user.role} ({user.sub})
          </span>
          <Button onClick={handleLogout} variant="outline" size="sm">
            Logout
          </Button>
        </div>
      </div>
    </nav>
  );
}
