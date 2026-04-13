import { Badge } from '../common/Badge';
import type { RecordType } from '../../types/api';

interface RecordTypeListProps {
  recordTypes: RecordType[];
  onEdit: (rt: RecordType) => void;
  onToggleActive: (rt: RecordType) => void;
  isAdmin: boolean;
}

export function RecordTypeList({ recordTypes, onEdit, onToggleActive, isAdmin }: RecordTypeListProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
              Name
            </th>
            <th scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
              Description
            </th>
            <th scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
              Status
            </th>
            {isAdmin && (
              <th scope="col" className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                Actions
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {recordTypes.map((rt) => (
            <tr key={rt.id} className="hover:bg-gray-50">
              <td className="px-4 py-3 text-sm font-medium text-gray-900">{rt.name}</td>
              <td className="px-4 py-3 text-sm text-gray-500">{rt.description ?? '—'}</td>
              <td className="px-4 py-3">
                <Badge
                  label={rt.is_active ? 'Active' : 'Inactive'}
                  color={rt.is_active ? 'green' : 'gray'}
                />
              </td>
              {isAdmin && (
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(rt)}
                      className="text-xs text-blue-600 underline hover:text-blue-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleActive(rt)}
                      className="text-xs text-gray-500 underline hover:text-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                      {rt.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
