import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useRecordTypes } from '../hooks/useRecordTypes';
import { RecordList } from '../components/records/RecordList';
import { RecordTypeFilter } from '../components/records/RecordTypeFilter';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { Nav } from '../components/common/Nav';

export function RecordsPage() {
  const { user } = useAuth();
  const { data: recordTypes } = useRecordTypes();
  const [filterTypeId, setFilterTypeId] = useState('');

  if (!user) return null;

  if (user.role === 'administrator') {
    return (
      <>
        <Nav />
        <main className="mx-auto max-w-4xl p-6">
          <ErrorBanner message="Administrators cannot access patient health records." />
        </main>
      </>
    );
  }

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-4xl p-6">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-xl font-semibold text-gray-900">Health Records</h1>
          <RecordTypeFilter
            recordTypes={recordTypes?.data ?? []}
            value={filterTypeId}
            onChange={setFilterTypeId}
          />
        </div>

        <RecordList
          patient_id={user.sub}
          record_type_id={filterTypeId || undefined}
        />
      </main>
    </>
  );
}
