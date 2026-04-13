import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { getRecordById, listRecords, type ListRecordsParams } from '../api/records';
import type { ListRecordsResult } from '../types/api';

export function useRecordsList(params: Omit<ListRecordsParams, 'cursor'>) {
  return useInfiniteQuery({
    queryKey: ['records', params],
    queryFn: ({ pageParam }) =>
      listRecords({ ...params, cursor: pageParam as string | undefined }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last: ListRecordsResult) =>
      last.has_more ? (last.next_cursor ?? undefined) : undefined,
    select: (data) => ({
      pages: data.pages,
      pageParams: data.pageParams,
    }),
  });
}

export function useRecordDetail(id: string) {
  return useQuery({
    queryKey: ['record', id],
    queryFn: () => getRecordById(id),
    enabled: !!id,
  });
}
