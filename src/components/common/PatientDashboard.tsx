import { Link } from 'react-router-dom';
import { Nav } from '../common/Nav';
import { Button } from '../common/Button';

export function PatientDashboard() {
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-4xl p-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-8">Welcome to Your Health Records</h1>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">View Records</h2>
              <p className="text-gray-600 mb-4">
                Access and view your uploaded health records.
              </p>
              <Link to="/records">
                <Button>View My Records</Button>
              </Link>
            </div>
            <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Upload Document</h2>
              <p className="text-gray-600 mb-4">
                Upload new health documents securely.
              </p>
              <Link to="/upload">
                <Button>Upload Document</Button>
              </Link>
            </div>
            <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Record Types</h2>
              <p className="text-gray-600 mb-4">
                View available record types for uploads.
              </p>
              <Link to="/record-types">
                <Button>View Types</Button>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
