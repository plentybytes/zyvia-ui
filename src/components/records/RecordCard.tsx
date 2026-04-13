import { Link } from 'react-router-dom';
import { Badge } from '../common/Badge';
import type { HealthRecordSummary } from '../../types/api';

const MIME_LABELS: Record<string, string> = {
  'application/pdf': 'PDF',
  'image/jpeg': 'JPEG',
  'image/png': 'PNG',
  'application/dicom': 'DICOM',
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function RecordCard({ record }: { record: HealthRecordSummary }) {
  return (
    <Link
      to={`/records/${record.id}`}
      className="block rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition hover:border-blue-400 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      aria-label={`View record: ${record.file_name}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-gray-900">{record.file_name}</p>
          <p className="mt-0.5 text-xs text-gray-500">
            {record.record_type.name} · {formatBytes(record.file_size_bytes)}
          </p>
        </div>
        <Badge
          label={MIME_LABELS[record.mime_type] ?? record.mime_type}
          color="blue"
        />
      </div>
      <p className="mt-2 text-xs text-gray-400">
        {new Date(record.created_at).toLocaleDateString()}
      </p>
    </Link>
  );
}
