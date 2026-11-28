import { API_CONFIG } from '../config/apiConfig';
import { ApiError } from './apiErrorHandler';
import { applyRequestInterceptor } from './requestInterceptor';
import { applyResponseInterceptor } from './responseInterceptor';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface ApiRequestConfig {
  method?: HttpMethod;
  params?: Record<string, string | number | boolean | null | undefined>;
  headers?: Record<string, string>;
  body?: unknown;
  timeoutMs?: number;
  skipAuth?: boolean;
  skipAuthRedirect?: boolean;
}

function buildUrl(
  endpoint: string,
  params?: Record<string, string | number | boolean | null | undefined>
): string {
  const path = endpoint.startsWith('http')
    ? endpoint
    : `${API_CONFIG.BASE_URL}/${endpoint.replace(/^\//, '')}`;

  if (!params) return path;

  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value));
    }
  }
  const qs = searchParams.toString();
  return qs ? `${path}?${qs}` : path;
}

export async function apiRequest<T>(
  endpoint: string,
  config: ApiRequestConfig = {}
): Promise<T> {
  const {
    method = 'GET',
    params,
    headers = {},
    body,
    timeoutMs = API_CONFIG.TIMEOUT_MS,
    skipAuth = false,
    skipAuthRedirect = false,
  } = config;

  const url = buildUrl(endpoint, params);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const requestInit = applyRequestInterceptor({
    url,
    method,
    headers,
    body,
    skipAuth,
  });

  try {
    const response = await fetch(url, {
      ...requestInit,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return await applyResponseInterceptor<T>(response, { skipAuthRedirect });
  } catch (error: unknown) {
    clearTimeout(timeoutId);
    if (error instanceof ApiError) {
      throw error;
    }
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError(
        408,
        'Request timed out',
        'The server took too long to respond. Please try again.'
      );
    }
    throw new ApiError(
      0,
      'Network request failed',
      'Unable to reach E-Way EV services. Please check your internet connection.'
    );
  }
}

export async function apiDownloadBlob(
  endpoint: string,
  config: Omit<ApiRequestConfig, 'body'> = {}
): Promise<{ blob: Blob; filename?: string }> {
  const {
    method = 'GET',
    params,
    headers = {},
    timeoutMs = API_CONFIG.DOWNLOAD_TIMEOUT_MS,
    skipAuth = false,
  } = config;

  const url = buildUrl(endpoint, params);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const requestInit = applyRequestInterceptor({
    url,
    method,
    headers: {
      Accept: 'text/csv, application/octet-stream, */*',
      ...headers,
    },
    skipAuth,
  });

  try {
    const response = await fetch(url, {
      ...requestInit,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      await applyResponseInterceptor(response);
    }

    const disposition = response.headers.get('content-disposition') || '';
    const match = disposition.match(/filename="?([^";]+)"?/i);
    const blob = await response.blob();
    return {
      blob,
      filename: match ? match[1] : undefined,
    };
  } catch (error: unknown) {
    clearTimeout(timeoutId);
    if (error instanceof ApiError) {
      throw error;
    }
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError(408, 'Download timed out', 'Export timed out. Please try again.');
    }
    throw new ApiError(0, 'Network request failed', 'Unable to download file from server.');
  }
}

export const httpClient = {
  get: <T>(endpoint: string, config?: Omit<ApiRequestConfig, 'method' | 'body'>) =>
    apiRequest<T>(endpoint, { ...config, method: 'GET' }),
  post: <T>(endpoint: string, body?: unknown, config?: Omit<ApiRequestConfig, 'method' | 'body'>) =>
    apiRequest<T>(endpoint, { ...config, method: 'POST', body }),
  put: <T>(endpoint: string, body?: unknown, config?: Omit<ApiRequestConfig, 'method' | 'body'>) =>
    apiRequest<T>(endpoint, { ...config, method: 'PUT', body }),
  patch: <T>(endpoint: string, body?: unknown, config?: Omit<ApiRequestConfig, 'method' | 'body'>) =>
    apiRequest<T>(endpoint, { ...config, method: 'PATCH', body }),
  delete: <T>(endpoint: string, config?: Omit<ApiRequestConfig, 'method' | 'body'>) =>
    apiRequest<T>(endpoint, { ...config, method: 'DELETE' }),
  downloadBlob: apiDownloadBlob,
};

export { ApiError };
