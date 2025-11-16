import { useQuery, useQueryClient } from '@tanstack/react-query';
import { callsApi, type CallsQueryParams } from '../services/api';
import type { CallRecord } from '../types';

export const callsKeys = {
  all: ['calls'] as const,
  list: (params: CallsQueryParams) => [...callsKeys.all, params] as const,
};

export function useCallsQuery(params: CallsQueryParams) {
  return useQuery({
    queryKey: callsKeys.list(params),
    queryFn: ({ signal }) => callsApi.getCalls(params, signal),
    placeholderData: (previousData) => previousData, // Keep old data while fetching new data
  });
}

// Optional: Prefetch next page
export function usePrefetchNextPage(currentParams: CallsQueryParams) {
  const queryClient = useQueryClient();

  return async () => {
    if (currentParams.page) {
      const nextPage = currentParams.page + 1;
      await queryClient.prefetchQuery({
        queryKey: callsKeys.list({ ...currentParams, page: nextPage }),
        queryFn: ({ signal }) => 
          callsApi.getCalls({ ...currentParams, page: nextPage }, signal),
      });
    }
  };
}