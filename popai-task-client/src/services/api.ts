import axios, { AxiosError } from 'axios';
import { getApiUrl } from '../config/config';
import { CallRecord } from '../types';

const api = axios.create({
  baseURL: getApiUrl('calls'),
  headers: {
    'Content-Type': 'application/json',
  }
});

export interface CallsQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  call_id?: string;
  user_id?: string;
  start_date?: string;
  end_date?: string;
}

export interface PaginationHeaders {
  total: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ApiResponse<T> {
  data: T;
  pagination: PaginationHeaders;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
    public code?: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const callsApi = {
  async getCalls(params: CallsQueryParams, signal?: AbortSignal): Promise<ApiResponse<CallRecord[]>> {
    try {
      const response = await api.get('', {
        params,
        signal,
      });

      const pagination: PaginationHeaders = {
        total: parseInt(response.headers['x-total-count'] || '0', 10),
        totalPages: parseInt(response.headers['x-total-pages'] || '0', 10),
        currentPage: parseInt(response.headers['x-current-page'] || '1', 10),
        pageSize: parseInt(response.headers['x-page-size'] || '100', 10),
        hasNextPage: response.headers['x-has-next-page'] === 'true',
        hasPreviousPage: response.headers['x-has-previous-page'] === 'true'
      };

      return {
        data: response.data,
        pagination
      };
    } catch (error) {
      if (error instanceof AxiosError) {
        throw new ApiError(
          error.response?.data?.message || error.message,
          error.response?.status,
          error.code
        );
      }
      throw new ApiError('An unexpected error occurred');
    }
  }
};