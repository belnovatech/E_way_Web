import { apiRequest, ApiError } from '../api/client/apiClient';

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers?: Record<string, string>;
  body?: unknown;
  timeoutMs?: number;
}

export { ApiError };

/**
 * Legacy-compatible HTTP client wrapper delegating to centralized src/api/client/apiClient.
 */
export async function apiClient<T>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const normalizedPath = endpoint.startsWith('/v1/') || endpoint === '/health'
    ? endpoint
    : `/v1/${endpoint.replace(/^\//, '')}`;
  return apiRequest<T>(normalizedPath, options);
}
