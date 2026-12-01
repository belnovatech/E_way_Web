import { httpClient } from '../../client/apiClient';
import { API_ENDPOINTS } from '../../config/apiEndpoints';
import { triggerBlobDownload } from '../../utils/responseFormatter';
import { AdminDashboardOverview, AdminReportsData } from '../../../admin/types/admin';

export const adminDashboardService = {
  getDashboard(): Promise<AdminDashboardOverview> {
    return httpClient.get<AdminDashboardOverview>(API_ENDPOINTS.ADMIN.DASHBOARD);
  },

  getReports(params?: {
    period?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<AdminReportsData> {
    return httpClient.get<AdminReportsData>(API_ENDPOINTS.ADMIN.REPORTS, {
      params,
    });
  },

  async exportSessionsCsv(params?: {
    startDate?: string;
    endDate?: string;
  }): Promise<void> {
    const { blob, filename } = await httpClient.downloadBlob(
      API_ENDPOINTS.ADMIN.REPORTS_SESSIONS_CSV,
      { params }
    );
    triggerBlobDownload(
      blob,
      filename || `eway_sessions_${new Date().toISOString().slice(0, 10)}.csv`
    );
  },
};
