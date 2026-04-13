import { useParams, useNavigate } from 'react-router-dom';
import { useRecordDetail } from '../hooks/useRecords';
import { RecordDetail } from '../components/records/RecordDetail';
import { Spinner } from '../components/common/Spinner';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { Button } from '../components/common/Button';
import { Nav } from '../components/common/Nav';

export function RecordDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, isLoading, isError, error, refetch } = useRecordDetail(id ?? '');

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-2xl p-6">
        <Button
          variant="secondary"
          className="mb-4"
          onClick={() => void navigate(-1)}
        >
          ← Back
        </Button>

        {isLoading && <Spinner label="Loading record…" size="lg" />}

        {isError && (
          <ErrorBanner
            message={(error as Error).message}
            onRetry={() => void refetch()}
          />
        )}

        {data && (
          <RecordDetail
            record={data}
            onRefresh={() => void refetch()}
          />
        )}
      </main>
    </>
  );
}
