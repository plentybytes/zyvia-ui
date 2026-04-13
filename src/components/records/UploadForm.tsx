import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useUpload } from '../../hooks/useUpload';
import { useRecordTypes } from '../../hooks/useRecordTypes';
import { FileInput } from '../common/FileInput';
import { ProgressBar } from '../common/ProgressBar';
import { Button } from '../common/Button';
import { ErrorBanner } from '../common/ErrorBanner';

export function UploadForm() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: recordTypesData } = useRecordTypes();
  const { state, upload, reset } = useUpload();

  const [formData, setFormData] = useState({
    patientId: user?.sub ?? '',
    recordTypeId: '',
    notes: '',
    recordDate: '',
    file: null as File | null,
  });

  function handleFieldChange(field: keyof typeof formData, value: string | File | null) {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!formData.file) return;
    await upload({
      patient_id: formData.patientId,
      record_type_id: formData.recordTypeId,
      file: formData.file,
      metadata: {
        notes: formData.notes || '',
        recordDate: formData.recordDate || new Date().toISOString().split('T')[0],
      },
    });
  }

  if (state.status === 'success' && state.successRecordId) {
    return (
      <div className="rounded-xl border border-green-200 bg-green-50 p-6 text-center">
        <p className="font-semibold text-green-800">Record uploaded successfully!</p>
        <div className="mt-4 flex justify-center gap-3">
          <Button onClick={() => void navigate(`/records/${state.successRecordId}`)}>
            View record
          </Button>
          <Button variant="secondary" onClick={reset}>
            Upload another
          </Button>
        </div>
      </div>
    );
  }

  const isSubmitting = state.status === 'uploading' || state.status === 'validating';

  return (
    <form
      aria-label="Upload health record"
      onSubmit={(e) => void handleSubmit(e)}
      className="flex flex-col gap-5"
    >
      {state.status === 'error' && state.errorMessage && (
        <ErrorBanner message={state.errorMessage} onRetry={reset} />
      )}

      <div className="flex flex-col gap-1">
        <label htmlFor="patient-id" className="text-sm font-medium text-gray-700">
          Patient ID
        </label>
        <input
          id="patient-id"
          type="text"
          value={formData.patientId}
          onChange={(e) => handleFieldChange('patientId', e.target.value)}
          required
          className="rounded-md border-gray-300 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
          placeholder="Patient UUID"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="record-type" className="text-sm font-medium text-gray-700">
          Record type
        </label>
        <select
          id="record-type"
          value={formData.recordTypeId}
          onChange={(e) => handleFieldChange('recordTypeId', e.target.value)}
          required
          className="rounded-md border-gray-300 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
        >
          <option value="">Select a type…</option>
          {recordTypesData?.data.map((rt) => (
            <option key={rt.id} value={rt.id}>
              {rt.name}
            </option>
          ))}
        </select>
      </div>

      <FileInput
        id="document"
        label="Document"
        accept=".pdf,.jpg,.jpeg,.png,.dcm"
        onChange={(file) => handleFieldChange('file', file)}
        error={
          state.status === 'error' && state.errorMessage?.toLowerCase().includes('file')
            ? (state.errorMessage ?? undefined)
            : undefined
        }
      />

      <div className="flex flex-col gap-1">
        <label htmlFor="notes" className="text-sm font-medium text-gray-700">
          Notes
        </label>
        <textarea
          id="notes"
          value={formData.notes}
          onChange={(e) => handleFieldChange('notes', e.target.value)}
          className="rounded-md border-gray-300 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
          placeholder="Any additional information about the record"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="record-date" className="text-sm font-medium text-gray-700">
          Record date
        </label>
        <input
          id="record-date"
          type="date"
          value={formData.recordDate}
          onChange={(e) => handleFieldChange('recordDate', e.target.value)}
          className="rounded-md border-gray-300 text-sm shadow-sm focus:border-blue-500 focus:ring-blue-500"
        />
      </div>

      {state.status === 'uploading' && (
        <ProgressBar value={state.progressPercent} />
      )}

      <Button
        type="submit"
        disabled={!formData.file || !formData.patientId || !formData.recordTypeId || isSubmitting}
        loading={isSubmitting}
        className="w-full"
      >
        Upload record
      </Button>
    </form>
  );
}
