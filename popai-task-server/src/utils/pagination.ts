import { PaginationQuery, PaginationMetadata, MAX_PAGE_SIZE, DEFAULT_PAGE_SIZE, DEFAULT_PAGE } from '../types/pagination';
import { logger } from './logger';

/**
 * Validates and normalizes pagination parameters
 */
export function validatePaginationParams(query: any): {
  page: number;
  limit: number;
  offset: number;
} {
  // Parse and validate page number
  let page = Number(query.page) || DEFAULT_PAGE;
  if (isNaN(page) || page < 1) {
    page = DEFAULT_PAGE;
  }

  // Parse and validate limit (page size)
  let limit = Number(query.limit) || DEFAULT_PAGE_SIZE;
  if (isNaN(limit) || limit < 1) {
    limit = DEFAULT_PAGE_SIZE;
  }
  if (limit > MAX_PAGE_SIZE) {
    limit = MAX_PAGE_SIZE;
  }

  // Calculate offset
  const offset = (page - 1) * limit;

  return { page, limit, offset };
}

/**
 * Creates pagination metadata
 */
export function createPaginationMetadata(
  currentPage: number,
  pageSize: number,
  totalItems: number
): PaginationMetadata {
  const totalPages = Math.ceil(totalItems / pageSize);
  const offset = (currentPage - 1) * pageSize;

  const metadata = {
    currentPage,
    pageSize,
    totalItems,
    totalPages,
    hasNextPage: currentPage < totalPages,
    hasPreviousPage: currentPage > 1,
    offset
  };

  logger.info('Created pagination metadata', metadata);

  return metadata;
}

/**
 * Gets the total count for a given query
 */
export function getTotalCount(db: any, baseQuery: string, params: any[]): number {
  // Build a safe COUNT query by wrapping the base query as a subquery.
  // This is robust to newlines and complex SELECT lists in the original query.
  // Ensure we don't accidentally include a trailing LIMIT/ORDER by wrapping the
  // baseQuery as-is (the caller should pass the base query without LIMIT/OFFSET).
  const countQuery = `SELECT COUNT(*) as count FROM (${baseQuery}) as _count_sub`;

  const stmt = db.prepare(countQuery);
  const result = stmt.get(...(params || [])) as { count?: number } | undefined;

  // Defensive: if nothing is returned or count is missing, return 0 instead of null/undefined
  const count = result && typeof result.count === 'number' ? result.count : 0;
  return count;
}