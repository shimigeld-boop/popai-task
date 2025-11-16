import Database from 'better-sqlite3';
import { config } from '../config/config';
import { Calls } from '../models/generated-types';
import { validatePaginationParams, getTotalCount, createPaginationMetadata } from '../utils/pagination';
import { CallsResponse } from '../types/service.types';
import { logger } from '../utils/logger';
import { PaginationQuery } from '../types/pagination';

export class CallsService {
  private db: Database.Database;
  private static instance: CallsService;

  private constructor() {
    try {
      this.db = new Database(config.database.path, { readonly: config.database.readonly });
      logger.info('Database connected successfully');
    } catch (error) {
      logger.error('Failed to connect to database', error);
      throw new Error('Database connection failed');
    }
  }

  public static getInstance(): CallsService {
    if (!CallsService.instance) {
      CallsService.instance = new CallsService();
    }
    return CallsService.instance;
  }

  private safeJsonParse(value: string | null): any {
    try {
      return value ? JSON.parse(value) : null;
    } catch {
      return value;
    }
  }

  async getCalls(queryParams: PaginationQuery & {
    call_id?: string;
    user_id?: string;
    call_direction?: string;
    start_date?: string;
    end_date?: string;
    search?: string;
  }): Promise<CallsResponse> {
    try {
      // Validate and normalize pagination parameters
      const { page, limit, offset } = validatePaginationParams(queryParams);
      const { call_id, user_id, call_direction, start_date, end_date, search } = queryParams;

      // Build the base query without pagination
      let baseQuery = `
        SELECT 
          call_id, 
          user_id, 
          call_setup_timestamp, 
          call_disconnected_timestamp, 
          call_direction, 
          duration, 
          transcript 
        FROM calls 
        WHERE 1=1
      `;
      const params: any[] = [];

      // Apply filters
      if (call_id) {
        baseQuery += " AND call_id LIKE ?";
        params.push(`%${call_id}%`);
      }

      if (user_id) {
        baseQuery += " AND user_id LIKE ?";
        params.push(`%${user_id}%`);
      }

      if (call_direction) {
        baseQuery += " AND call_direction LIKE ?";
        params.push(`%${call_direction}%`);
      }

      // Handle date filtering
      if (start_date || end_date) {
        if (start_date) {
          baseQuery += " AND substr(call_setup_timestamp, 1, 10) >= ?";
          params.push(start_date);
        }

        if (end_date) {
          baseQuery += " AND substr(call_setup_timestamp, 1, 10) <= ?";
          params.push(end_date);
        } else {
          baseQuery += " AND substr(call_setup_timestamp, 1, 10) <= ?";
          params.push(new Date().toISOString().split('T')[0]);
        }
      }

      if (search) {
        baseQuery += " AND (call_id LIKE ? OR user_id LIKE ? OR call_direction LIKE ? OR transcript LIKE ?)";
        const like = `%${search}%`;
        params.push(like, like, like, like);
      }

      // Get total count for pagination
      const totalItems = getTotalCount(this.db, baseQuery, params);
      
      // Pagination calculation (kept at info level if needed)
      logger.info('Pagination calculation', {
        totalItems,
        limit,
        page,
        offset
      });

      // Add ordering and pagination
      const query = baseQuery + " ORDER BY call_setup_timestamp DESC LIMIT ? OFFSET ?";
      const paginatedParams = [...params, limit, offset];

      const stmt = this.db.prepare(query);
      const results = stmt.all(...paginatedParams) as Calls[];

      const formatted = results.map((r) => ({
        ...r,
        transcript: this.safeJsonParse(r.transcript),
      }));

      // Use the pagination metadata helper and transform to match PaginationData interface
      const metadata = createPaginationMetadata(page, limit, totalItems);
      
      const paginationData = {
        total: metadata.totalItems,
        totalPages: metadata.totalPages,
        currentPage: metadata.currentPage,
        pageSize: metadata.pageSize,
        hasNextPage: metadata.hasNextPage,
        hasPreviousPage: metadata.hasPreviousPage
      };

      return {
        data: formatted,
        pagination: paginationData
      };
    } catch (error) {
      logger.error('Failed to fetch calls', error);
      throw new Error(`Failed to fetch calls: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}