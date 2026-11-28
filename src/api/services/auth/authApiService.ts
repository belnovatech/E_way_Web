import { httpClient } from '../../client/apiClient';
import { API_ENDPOINTS } from '../../config/apiEndpoints';
import {
  SendOtpRequest,
  SendOtpResponse,
  VerifyOtpRequest,
  VerifyOtpResponse,
  LoginCredentialsRequest,
  User,
} from '../../../types/auth';

export interface AuthMeResponse extends User {
  publicCode?: string;
  roleCode?: string | null;
  roleName?: string | null;
  permissions?: string[];
  zoneIds?: string[] | null;
}

export interface AuthVerifyOtpApiResponse extends VerifyOtpResponse {
  expiresAt?: string;
  isNewUser?: boolean;
  isProfileComplete?: boolean;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface ChangePasswordResponse {
  success?: boolean;
  message: string;
}

export const authApiService = {
  sendOtp(payload: SendOtpRequest): Promise<SendOtpResponse> {
    return httpClient.post<SendOtpResponse>(
      API_ENDPOINTS.AUTH.SEND_OTP,
      {
        countryCode: payload.countryCode || '+91',
        phoneNumber: payload.phoneNumber,
        role: payload.role || 'customer',
      },
      { skipAuth: true }
    );
  },

  verifyOtp(payload: VerifyOtpRequest): Promise<AuthVerifyOtpApiResponse> {
    return httpClient.post<AuthVerifyOtpApiResponse>(
      API_ENDPOINTS.AUTH.VERIFY_OTP,
      {
        countryCode: payload.countryCode || '+91',
        phoneNumber: payload.phoneNumber,
        role: payload.role || 'customer',
        otp: payload.otp,
      },
      { skipAuth: true }
    );
  },

  login(payload: LoginCredentialsRequest): Promise<AuthVerifyOtpApiResponse> {
    return httpClient.post<AuthVerifyOtpApiResponse>(
      API_ENDPOINTS.AUTH.LOGIN,
      {
        email: payload.email,
        password: payload.password,
        role: payload.role || 'admin',
      },
      { skipAuth: true, skipAuthRedirect: true }
    );
  },

  logout(): Promise<{ success?: boolean; message?: string }> {
    return httpClient.post<{ success?: boolean; message?: string }>(
      API_ENDPOINTS.AUTH.LOGOUT,
      undefined,
      { skipAuthRedirect: true }
    );
  },

  getMe(): Promise<AuthMeResponse> {
    return httpClient.get<AuthMeResponse>(API_ENDPOINTS.AUTH.ME);
  },

  changePassword(payload: ChangePasswordPayload): Promise<ChangePasswordResponse> {
    return httpClient.post<ChangePasswordResponse>(
      API_ENDPOINTS.AUTH.CHANGE_PASSWORD,
      payload
    );
  },
};
