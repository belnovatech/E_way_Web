import { httpClient } from '../../client/apiClient';
import { API_ENDPOINTS } from '../../config/apiEndpoints';
import { CustomerDashboardData, CustomerProfile } from '../../../types/customer';
import { DashboardSummary } from '../../../types/dashboard';

export interface CustomerSettings {
  smsNotifications: boolean;
  pushNotifications: boolean;
  emailInvoices: boolean;
  autoStopBatteryPercent: number;
  language: string;
  companyName?: string | null;
  gstin?: string | null;
}

export interface UpdateCustomerProfilePayload {
  name?: string;
  email?: string | null;
  city?: string;
  state?: string;
}

export const customerProfileService = {
  getProfile(): Promise<CustomerProfile> {
    return httpClient.get<CustomerProfile>(API_ENDPOINTS.CUSTOMER.PROFILE);
  },

  updateProfile(payload: UpdateCustomerProfilePayload): Promise<CustomerProfile> {
    return httpClient.patch<CustomerProfile>(API_ENDPOINTS.CUSTOMER.PROFILE, payload);
  },

  getSettings(): Promise<CustomerSettings> {
    return httpClient.get<CustomerSettings>(API_ENDPOINTS.CUSTOMER.SETTINGS);
  },

  updateSettings(payload: Partial<CustomerSettings>): Promise<CustomerSettings> {
    return httpClient.put<CustomerSettings>(API_ENDPOINTS.CUSTOMER.SETTINGS, payload);
  },

  getDashboard(params?: { lat?: number; lng?: number }): Promise<CustomerDashboardData> {
    return httpClient.get<CustomerDashboardData>(API_ENDPOINTS.CUSTOMER.DASHBOARD, {
      params,
    });
  },

  getLegacyDashboardSummary(): Promise<DashboardSummary> {
    return httpClient.get<DashboardSummary>(
      API_ENDPOINTS.CUSTOMER.LEGACY_DASHBOARD_SUMMARY
    );
  },
};
