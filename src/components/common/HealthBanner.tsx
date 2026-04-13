import { useEffect, useState } from 'react';
import { apiFetch } from '../../api/client';

export function HealthBanner() {
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    apiFetch<unknown>('/health')
      .then(() => setUnavailable(false))
      .catch(() => setUnavailable(true));
  }, []);

  if (!unavailable) return null;

  return (
    <div
      role="alert"
      className="sticky top-0 z-50 bg-yellow-50 px-4 py-2 text-center text-sm text-yellow-800 shadow"
    >
      Cannot reach the zyvia API. Some features may be unavailable.
    </div>
  );
}
