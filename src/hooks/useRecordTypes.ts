import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createRecordType,
  listRecordTypes,
  updateRecordType,
} from '../api/record-types';
import type { CreateRecordTypeRequest, UpdateRecordTypeRequest } from '../types/api';

const QUERY_KEY = ['record-types'] as const;

export function useRecordTypes(includeInactive = false) {
  return useQuery({
    queryKey: [...QUERY_KEY, { includeInactive }],
    queryFn: () => listRecordTypes(includeInactive),
  });
}

export function useCreateRecordType() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateRecordTypeRequest) => createRecordType(body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
}

export function useUpdateRecordType() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateRecordTypeRequest }) =>
      updateRecordType(id, body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: QUERY_KEY });
    },
  });
}
