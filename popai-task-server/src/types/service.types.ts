import { Calls } from '../models/generated-types';

export interface PaginationData {
  total: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ServiceResponse<T> {
  data: T[];
  pagination: PaginationData;
}

export type CallsResponse = ServiceResponse<Calls>;