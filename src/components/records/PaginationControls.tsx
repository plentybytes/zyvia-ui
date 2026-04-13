import { Button } from '../common/Button';

interface PaginationControlsProps {
  hasMore: boolean;
  isFetchingNext: boolean;
  onLoadMore: () => void;
}

export function PaginationControls({ hasMore, isFetchingNext, onLoadMore }: PaginationControlsProps) {
  if (!hasMore) return null;

  return (
    <div className="mt-6 flex justify-center">
      <Button
        variant="secondary"
        onClick={onLoadMore}
        loading={isFetchingNext}
        disabled={isFetchingNext}
      >
        Load more
      </Button>
    </div>
  );
}
