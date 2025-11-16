import { 
  useQuery, 
  useQueryClient,
  useMutation,
  useInfiniteQuery
} from '@tanstack/react-query';
import { useState } from 'react';
import { callsApi, type CallsQueryParams } from '../services/api';
import type { CallRecord } from '../types';

// Query keys
export const callsKeys = {
  all: ['calls'] as const,
  lists: () => [...callsKeys.all, 'list'] as const,
  list: (params: CallsQueryParams) => [...callsKeys.lists(), params] as const,
  filters: () => [...callsKeys.all, 'filters'] as const,
  selected: () => [...callsKeys.all, 'selected'] as const,
};

// Types
interface CallsState {
  filters: {
    call_id: string;
    user_id: string;
    startDate: string;
    endDate: string;
  };
  globalSearch: string;
  sorting: {
    field: string;
    direction: 'asc' | 'desc';
  };
}

const initialState: CallsState = {
  filters: {
    call_id: "",
    user_id: "",
    startDate: "",
    endDate: "",
  },
  globalSearch: "",
  sorting: {
    field: '',
    direction: 'asc',
  },
};

// Main hook for calls data and state management
export function useCalls(initialParams?: Partial<CallsQueryParams>) {
  const queryClient = useQueryClient();
  const [state, setState] = useState<CallsState>(initialState);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(100);

  // Combine state into query params
  const queryParams: CallsQueryParams = {
    page,
    limit: pageSize,
    search: state.globalSearch,
    call_id: state.filters.call_id,
    user_id: state.filters.user_id,
    start_date: state.filters.startDate,
    end_date: state.filters.endDate,
    ...initialParams,
  };

  // Main query for calls data
  const {
    data: response,
    error,
    isLoading,
    isError,
    isFetching,
  } = useQuery({
    queryKey: callsKeys.list(queryParams),
    queryFn: ({ signal }) => callsApi.getCalls(queryParams, signal),
    placeholderData: keepPreviousData => keepPreviousData,
  });

  // Selected call state with optimistic updates
  const [selectedCallId, setSelectedCallId] = useState<string | null>(null);
  const selectedCall = response?.data.find(call => call.call_id === selectedCallId) ?? null;

  // Mutations
  const setFilterMutation = useMutation({
    mutationFn: ({ field, value }: { field: keyof CallsState['filters']; value: string }) => {
      // This would normally be an API call. For local state, we'll return a Promise
      return Promise.resolve({ field, value });
    },
    onMutate: async ({ field, value }) => {
      // Cancel outgoing fetches that might overwrite our optimistic update
      await queryClient.cancelQueries({ queryKey: callsKeys.list(queryParams) });

      // Store current state for rollback
      const previousState = queryClient.getQueryData(callsKeys.list(queryParams));

      // Optimistically update filters
      setState(prev => ({
        ...prev,
        filters: {
          ...prev.filters,
          [field]: value,
        }
      }));

      // Reset to page 1 when filters change
      setPage(1);

      return { previousState };
    },
    onError: (err, variables, context) => {
      // Rollback on error
      if (context?.previousState) {
        queryClient.setQueryData(callsKeys.list(queryParams), context.previousState);
      }
    },
    onSettled: () => {
      // Refetch after error or success
      queryClient.invalidateQueries({ queryKey: callsKeys.lists() });
    },
  });

  const setGlobalSearchMutation = useMutation({
    mutationFn: (search: string) => Promise.resolve(search),
    onMutate: async (search) => {
      await queryClient.cancelQueries({ queryKey: callsKeys.list(queryParams) });
      const previousState = queryClient.getQueryData(callsKeys.list(queryParams));

      setState(prev => ({
        ...prev,
        globalSearch: search,
      }));
      setPage(1);

      return { previousState };
    },
    onError: (err, variables, context) => {
      if (context?.previousState) {
        queryClient.setQueryData(callsKeys.list(queryParams), context.previousState);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: callsKeys.lists() });
    },
  });

  const setSortingMutation = useMutation({
    mutationFn: ({ field, direction }: { field: string; direction: 'asc' | 'desc' }) => 
      Promise.resolve({ field, direction }),
    onMutate: async ({ field, direction }) => {
      await queryClient.cancelQueries({ queryKey: callsKeys.list(queryParams) });
      const previousState = queryClient.getQueryData(callsKeys.list(queryParams));

      setState(prev => ({
        ...prev,
        sorting: { field, direction },
      }));

      return { previousState };
    },
    onError: (err, variables, context) => {
      if (context?.previousState) {
        queryClient.setQueryData(callsKeys.list(queryParams), context.previousState);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: callsKeys.lists() });
    },
  });

  // Prefetch next page
  const prefetchNextPage = async () => {
    if (response?.pagination.hasNextPage) {
      const nextPageParams = { ...queryParams, page: page + 1 };
      await queryClient.prefetchQuery({
        queryKey: callsKeys.list(nextPageParams),
        queryFn: ({ signal }) => callsApi.getCalls(nextPageParams, signal),
      });
    }
  };

  return {
    // Data
    calls: response?.data ?? [],
    pagination: response?.pagination,
    selectedCall,
    
    // Loading states
    isLoading,
    isError,
    isFetching,
    error,

    // State
    filters: state.filters,
    globalSearch: state.globalSearch,
    sorting: state.sorting,
    page,
    pageSize,

    // Actions
    setFilter: (field: keyof CallsState['filters'], value: string) => 
      setFilterMutation.mutate({ field, value }),
    setGlobalSearch: (search: string) => 
      setGlobalSearchMutation.mutate(search),
    setSorting: (field: string, direction: 'asc' | 'desc') => 
      setSortingMutation.mutate({ field, direction }),
    setPage,
    setPageSize,
    setSelectedCall: (call: CallRecord | null) => 
      setSelectedCallId(call?.call_id ?? null),
    
    // Utils
    prefetchNextPage,
  };
}