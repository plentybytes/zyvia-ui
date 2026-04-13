import { RecordCard } from './RecordCard';
import { PaginationControls } from './PaginationControls';
import { Spinner } from '../common/Spinner';
import { EmptyState } from '../common/EmptyState';
import { ErrorBanner } from '../common/ErrorBanner';
import { useRecordsList } from '../../hooks/useRecords';
import type { ListRecordsParams } from '../../api/records';

type RecordListParams = Omit<ListRecordsParams, 'cursor'>;

export function RecordList(params: RecordListParams) {
  const { data, isLoading, isError, error, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useRecordsList(params);

  if (isLoading) return <Spinner label="Loading records…" size="lg" />;

  if (isError) {
    return (
      <ErrorBanner
        message={(error as Error).message}
        onRetry={() => window.location.reload()}
      />
    );
  }

  const allRecords = data?.pages.flatMap((p) => p.data) ?? [];

  if (allRecords.length === 0) {
    return (
      <EmptyState
        title="No records found"
        description="No health records match the current filter."
      />
    );
  }

  return (
    <div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" role="list">
        {allRecords.map((record) => (
          <li key={record.id}>
            <RecordCard record={record} />
          </li>
        ))}
      </ul>
      <PaginationControls
        hasMore={hasNextPage ?? false}
        isFetchingNext={isFetchingNextPage}
        onLoadMore={() => void fetchNextPage()}
      />
    </div>
  );
}
