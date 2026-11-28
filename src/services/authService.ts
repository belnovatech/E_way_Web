import {
  SendOtpRequest,
  SendOtpResponse,
  VerifyOtpRequest,
  LoginCredentialsRequest,
  User,
} from '../types/auth';
import {
  authApiService,
  AuthMeResponse,
  AuthVerifyOtpApiResponse,
  ChangePasswordPayload,
  ChangePasswordResponse,
} from '../api/services/auth/authApiService';
import {
  API_CONFIG,
  clearStoredAuthSession,
  setStoredAuthToken,
} from '../api/config/apiConfig';

/**
 * Authentication Service
 * Integrates all 6 Auth endpoints (/v1/auth/send-otp, verify-otp, login, logout, me, change-password).
 */
class AuthService {
  async sendOtp(params: SendOtpRequest): Promise<SendOtpResponse> {
    return authApiService.sendOtp(params);
  }

  async verifyOtp(params: VerifyOtpRequest): Promise<AuthVerifyOtpApiResponse> {
    const result = await authApiService.verifyOtp(params);
    if (result.token) {
      setStoredAuthToken(result.token);
    }
    if (result.user) {
      sessionStorage.setItem(API_CONFIG.USER_INFO_KEY, JSON.stringify(result.user));
    }
    return result;
  }

  async loginWithCredentials(
    params: LoginCredentialsRequest
  ): Promise<AuthVerifyOtpApiResponse> {
    const result = await authApiService.login(params);
    if (result.token) {
      setStoredAuthToken(result.token);
    }
    if (result.user) {
      sessionStorage.setItem(API_CONFIG.USER_INFO_KEY, JSON.stringify(result.user));
    }
    return result;
  }

  async getMe(): Promise<AuthMeResponse> {
    const me = await authApiService.getMe();
    sessionStorage.setItem(API_CONFIG.USER_INFO_KEY, JSON.stringify(me));
    return me;
  }

  async changePassword(payload: ChangePasswordPayload): Promise<ChangePasswordResponse> {
    return authApiService.changePassword(payload);
  }

  getStoredSession(): { token: string | null; user: User | null } {
    try {
      const token = sessionStorage.getItem(API_CONFIG.AUTH_TOKEN_KEY);
      const rawUser = sessionStorage.getItem(API_CONFIG.USER_INFO_KEY);
      const user = rawUser ? (JSON.parse(rawUser) as User) : null;
      return { token, user };
    } catch {
      return { token: null, user: null };
    }
  }

  logout(): void {
    const token = sessionStorage.getItem(API_CONFIG.AUTH_TOKEN_KEY);
    if (token) {
      authApiService.logout().catch(() => { });
    }
    clearStoredAuthSession();
  }
}

export const authService = new AuthService();
