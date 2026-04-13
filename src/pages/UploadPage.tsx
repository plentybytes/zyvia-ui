import { useAuth } from '../hooks/useAuth';
import { UploadForm } from '../components/records/UploadForm';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { Nav } from '../components/common/Nav';

export function UploadPage() {
  const { user } = useAuth();

  if (!user || (user.role !== 'provider' && user.role !== 'patient')) {
    return (
      <>
        <Nav />
        <main className="mx-auto max-w-lg p-6">
          <ErrorBanner message="Access denied. Uploading health records requires the provider or patient role." />
        </main>
      </>
    );
  }

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-lg p-6">
        <h1 className="mb-6 text-xl font-semibold text-gray-900">Upload Health Record</h1>
        <UploadForm />
      </main>
    </>
  );
}
