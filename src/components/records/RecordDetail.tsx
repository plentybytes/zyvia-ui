import type { HealthRecordDetail } from '../../types/api';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const MIME_LABELS: Record<string, string> = {
  'application/pdf': 'PDF',
  'image/jpeg': 'JPEG',
  'image/png': 'PNG',
  'application/dicom': 'DICOM',
};

interface RecordDetailProps {
  record: HealthRecordDetail;
  onRefresh?: () => void;
}

export function RecordDetail({ record, onRefresh }: RecordDetailProps) {
  const isExpired = new Date(record.download_url_expires_at) <= new Date();

  return (
    <article className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <header className="mb-4 flex items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">{record.file_name}</h2>
          <p className="mt-0.5 text-sm text-gray-500">
            {record.record_type.name} · {formatBytes(record.file_size_bytes)}
          </p>
        </div>
        <Badge label={MIME_LABELS[record.mime_type] ?? record.mime_type} color="blue" />
      </header>

      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="font-medium text-gray-600">Uploaded</dt>
          <dd className="text-gray-900">{new Date(record.created_at).toLocaleString()}</dd>
        </div>
        <div>
          <dt className="font-medium text-gray-600">File type</dt>
          <dd className="text-gray-900">{record.mime_type}</dd>
        </div>
      </dl>

      <div className="mt-6">
        {isExpired ? (
          <div className="flex items-center gap-3">
            <p className="text-sm text-amber-700">Link expired — refresh to get a new download link.</p>
            {onRefresh && (
              <Button variant="secondary" onClick={onRefresh}>
                Refresh link
              </Button>
            )}
          </div>
        ) : (
          <a
            href={record.download_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
          >
            Download
          </a>
        )}
      </div>
    </article>
  );
}
