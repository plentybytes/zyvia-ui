import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useRecordTypes, useCreateRecordType, useUpdateRecordType } from '../hooks/useRecordTypes';
import { RecordTypeList } from '../components/record-types/RecordTypeList';
import { RecordTypeForm } from '../components/record-types/RecordTypeForm';
import { Modal } from '../components/common/Modal';
import { Button } from '../components/common/Button';
import { Spinner } from '../components/common/Spinner';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { Nav } from '../components/common/Nav';
import type { RecordType } from '../types/api';

type ModalMode = 'create' | 'edit' | null;

export function RecordTypesPage() {
  const { user } = useAuth();
  const { data, isLoading, isError, error } = useRecordTypes(true);
  const createMutation = useCreateRecordType();
  const updateMutation = useUpdateRecordType();

  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [editTarget, setEditTarget] = useState<RecordType | undefined>();

  const isAdmin = user?.role === 'administrator';

  function openCreate() {
    setEditTarget(undefined);
    setModalMode('create');
  }

  function openEdit(rt: RecordType) {
    setEditTarget(rt);
    setModalMode('edit');
  }

  function closeModal() {
    setModalMode(null);
    setEditTarget(undefined);
  }

  async function handleCreate(formData: { name: string; description: string }) {
    await createMutation.mutateAsync({
      name: formData.name,
      description: formData.description || undefined,
    });
    closeModal();
  }

  async function handleEdit(formData: { name: string; description: string }) {
    if (!editTarget) return;
    await updateMutation.mutateAsync({
      id: editTarget.id,
      body: { description: formData.description || undefined },
    });
    closeModal();
  }

  async function handleToggleActive(rt: RecordType) {
    await updateMutation.mutateAsync({
      id: rt.id,
      body: { is_active: !rt.is_active },
    });
  }

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-4xl p-6">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-gray-900">Record Types</h1>
          {isAdmin && <Button onClick={openCreate}>Add record type</Button>}
        </div>

        {isLoading && <Spinner label="Loading record types…" />}

        {isError && (
          <ErrorBanner message={(error as Error).message} />
        )}

        {data && (
          <RecordTypeList
            recordTypes={data.data}
            onEdit={openEdit}
            onToggleActive={(rt) => void handleToggleActive(rt)}
            isAdmin={isAdmin}
          />
        )}

        <Modal
          isOpen={modalMode !== null}
          title={modalMode === 'edit' ? 'Edit Record Type' : 'New Record Type'}
          onClose={closeModal}
        >
          <RecordTypeForm
            key={editTarget?.id ?? 'create'}
            editTarget={editTarget}
            onSubmit={modalMode === 'edit' ? handleEdit : handleCreate}
            onCancel={closeModal}
          />
        </Modal>
      </main>
    </>
  );
}
