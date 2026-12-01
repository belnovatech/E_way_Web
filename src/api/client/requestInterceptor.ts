import { getStoredAuthToken } from '../config/apiConfig';

export interface RequestInterceptorContext {
  url: string;
  method: string;
  headers: Record<string, string>;
  body?: unknown;
  skipAuth?: boolean;
}

/**
 * Applies standard JSON headers and attaches Bearer JWT when available.
 */
export function applyRequestInterceptor(
  ctx: RequestInterceptorContext
): RequestInit {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...ctx.headers,
  };

  if (ctx.body !== undefined && !(ctx.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (!ctx.skipAuth && !headers['Authorization']) {
    const token = getStoredAuthToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  return {
    method: ctx.method,
    headers,
    body:
      ctx.body === undefined
        ? undefined
        : ctx.body instanceof FormData
        ? ctx.body
        : JSON.stringify(ctx.body),
  };
}
