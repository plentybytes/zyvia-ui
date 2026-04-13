import type { RecordType } from '../../types/api';

interface RecordTypeFilterProps {
  recordTypes: RecordType[];
  value: string;
  onChange: (id: string) => void;
}

export function RecordTypeFilter({ recordTypes, value, onChange }: RecordTypeFilterProps) {
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="record-type-filter" className="text-sm font-medium text-gray-700">
        Filter by type
      </label>
      <select
        id="record-type-filter"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-md border-gray-300 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
      >
        <option value="">All types</option>
        {recordTypes.map((rt) => (
          <option key={rt.id} value={rt.id}>
            {rt.name}
          </option>
        ))}
      </select>
    </div>
  );
}
