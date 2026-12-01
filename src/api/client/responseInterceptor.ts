import { API_CONFIG, clearStoredAuthSession, getStoredAuthToken } from '../config/apiConfig';
import { buildApiError } from './apiErrorHandler';

/**
 * Parses HTTP responses (JSON / text / null) and handles 401 session invalidation.
 */
export async function applyResponseInterceptor<T>(
  response: Response,
  options?: { skipAuthRedirect?: boolean }
): Promise<T> {
  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get('content-type') || '';
  let data: unknown = null;

  if (contentType.includes('application/json')) {
    const text = await response.text();
    data = text ? JSON.parse(text) : null;
  } else {
    const text = await response.text();
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    if (response.status === 401 && !options?.skipAuthRedirect && getStoredAuthToken()) {
      clearStoredAuthSession();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(API_CONFIG.UNAUTHORIZED_EVENT));
      }
    }
    throw buildApiError(response.status, data);
  }

  return data as T;
}
