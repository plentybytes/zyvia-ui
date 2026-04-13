import { useState, type FormEvent } from 'react';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { ErrorBanner } from '../common/ErrorBanner';
import type { RecordType } from '../../types/api';

interface RecordTypeFormProps {
  onSubmit: (data: { name: string; description: string }) => Promise<void>;
  onCancel: () => void;
  editTarget?: RecordType;
}

export function RecordTypeForm({ onSubmit, onCancel, editTarget }: RecordTypeFormProps) {
  const [name, setName] = useState(editTarget?.name ?? '');
  const [description, setDescription] = useState(editTarget?.description ?? '');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!name.trim()) { setError('Name is required.'); return; }
    setSubmitting(true);
    try {
      await onSubmit({ name: name.trim(), description: description.trim() });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-4" noValidate>
      {error && <ErrorBanner message={error} />}

      <Input
        label="Name"
        id="record-type-name"
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        disabled={!!editTarget}
        placeholder="e.g. Blood Test"
      />

      <Input
        label="Description"
        id="record-type-description"
        type="text"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Optional description"
      />

      <div className="flex justify-end gap-3">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" loading={submitting}>
          {editTarget ? 'Save changes' : 'Create'}
        </Button>
      </div>
    </form>
  );
}
