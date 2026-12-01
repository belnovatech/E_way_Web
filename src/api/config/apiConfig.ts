/**
 * Centralized API Configuration
 * Reads environment variables and defines global client constants.
 */
export const API_CONFIG = {
  BASE_URL: (
    import.meta.env.VITE_API_BASE_URL || 'https://eway-api-33je.onrender.com'
  ).replace(/\/$/, ''),
  TIMEOUT_MS: 20000,
  DOWNLOAD_TIMEOUT_MS: 45000,
  AUTH_TOKEN_KEY: 'vg_auth_token',
  USER_INFO_KEY: 'vg_user_info',
  SA_SESSION_KEY: 'vg_super_admin_session_v1',
  UNAUTHORIZED_EVENT: 'vg:auth:unauthorized',
} as const;

export function getStoredAuthToken(): string | null {
  try {
    return sessionStorage.getItem(API_CONFIG.AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredAuthToken(token: string): void {
  try {
    sessionStorage.setItem(API_CONFIG.AUTH_TOKEN_KEY, token);
  } catch {
    // ignore storage restriction
  }
}

export function clearStoredAuthSession(): void {
  try {
    sessionStorage.removeItem(API_CONFIG.AUTH_TOKEN_KEY);
    sessionStorage.removeItem(API_CONFIG.USER_INFO_KEY);
    sessionStorage.removeItem(API_CONFIG.SA_SESSION_KEY);
    sessionStorage.removeItem('vg_pending_phone');
    sessionStorage.removeItem('vg_pending_role');
  } catch {
    // ignore
  }
}
