import { useCallback, useState } from 'react';
import { uploadRecord } from '../api/records';
import { ALLOWED_MIME_TYPES, MAX_FILE_SIZE_BYTES, type UploadState } from '../types/api';

export interface UploadFields {
  patient_id: string;
  record_type_id: string;
  file: File;
  metadata?: Record<string, string>;
}

const INITIAL_STATE: UploadState = {
  status: 'idle',
  progressPercent: 0,
  errorMessage: null,
  successRecordId: null,
};

export function useUpload() {
  const [state, setState] = useState<UploadState>(INITIAL_STATE);

  const reset = useCallback(() => setState(INITIAL_STATE), []);

  const validate = useCallback(
    async (fields: UploadFields): Promise<boolean> => {
      setState((s) => ({ ...s, status: 'validating', errorMessage: null }));

      if (!ALLOWED_MIME_TYPES.includes(fields.file.type as (typeof ALLOWED_MIME_TYPES)[number])) {
        setState((s) => ({
          ...s,
          status: 'error',
          errorMessage: `Unsupported file type: ${fields.file.type}. Allowed: PDF, JPEG, PNG, DICOM`,
        }));
        return false;
      }

      if (fields.file.size > MAX_FILE_SIZE_BYTES) {
        setState((s) => ({
          ...s,
          status: 'error',
          errorMessage: 'File exceeds the 50 MB size limit.',
        }));
        return false;
      }

      setState((s) => ({ ...s, status: 'idle' }));
      return true;
    },
    [],
  );

  const upload = useCallback(
    async (fields: UploadFields): Promise<void> => {
      const valid = await validate(fields);
      if (!valid) return;

      setState((s) => ({ ...s, status: 'uploading', progressPercent: 0 }));

      try {
        const result = await uploadRecord({
          ...fields,
          onProgress: (percent) =>
            setState((s) => ({ ...s, progressPercent: percent })),
        });
        setState({
          status: 'success',
          progressPercent: 100,
          errorMessage: null,
          successRecordId: result.id,
        });
      } catch (err) {
        setState((s) => ({
          ...s,
          status: 'error',
          errorMessage: err instanceof Error ? err.message : 'Upload failed.',
        }));
      }
    },
    [validate],
  );

  return { state, validate, upload, reset };
}
