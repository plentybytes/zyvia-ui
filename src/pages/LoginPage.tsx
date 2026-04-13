import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';

export function LoginPage() {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [id, setId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [attempted, setAttempted] = useState(false);

  // Redirect after successful authentication
  useEffect(() => {
    if (isAuthenticated && user) {
      const dest = user.role === 'administrator' ? '/record-types' : '/';
      void navigate(dest, { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  // Show error when login attempt failed
  useEffect(() => {
    if (attempted && !isAuthenticated) {
      setError('Invalid login attempt.');
    }
    setAttempted(false);
  }, [attempted, isAuthenticated]);

  function handleLogin(role: 'patient' | 'provider' | 'administrator') {
    setError(null);
    if (!id.trim()) {
      setError('Please enter an ID.');
      return;
    }
    const token = `fake-${role}-${id.trim()}`;
    login(token);
    setAttempted(true);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-md">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-gray-900">Zyvia Health Records</h1>
          <p className="mt-1 text-sm text-gray-500">Sign in to your account</p>
        </div>

        <div className="flex flex-col gap-4" aria-label="Sign in form">
          <Input
            label="ID"
            id="id"
            type="text"
            autoComplete="off"
            placeholder="Enter your ID"
            value={id}
            onChange={(e) => setId(e.target.value)}
            error={error ?? undefined}
          />

          <div className="flex gap-2">
            <Button
              onClick={() => handleLogin('patient')}
              className="flex-1"
              variant="outline"
              colorScheme="blue"
            >
              Login as Patient
            </Button>
            <Button
              onClick={() => handleLogin('provider')}
              className="flex-1"
              variant="outline"
              colorScheme="green"
            >
              Login as Provider
            </Button>
            <Button
              onClick={() => handleLogin('administrator')}
              className="flex-1"
              variant="outline"
              colorScheme="red"
            >
              Login as Admin
            </Button>
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-gray-400">
          Dev: generate a token with{' '}
          <code className="rounded bg-gray-100 px-1 py-0.5">npm run dev:token</code>
          {' '}in zyvia-api.
        </p>
      </div>
    </div>
  );
}
