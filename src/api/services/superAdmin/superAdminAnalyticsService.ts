import { httpClient } from '../../client/apiClient';
import { API_ENDPOINTS } from '../../config/apiEndpoints';
import { unwrapListResponse, triggerBlobDownload } from '../../utils/responseFormatter';
import {
  SuperAdminDashboardMetrics,
  SuperAdminAuditLog,
  ReportType,
} from '../../../super-admin/types/superAdmin';

export interface SuperAdminReportApiResponse {
  type: ReportType;
  title: string;
  generatedAt: string;
  filters?: {
    areaId?: number | null;
    adminId?: number | null;
    startDate?: string;
    endDate?: string;
  };
  columns: { key: string; label: string; isNumeric?: boolean; isCurrency?: boolean }[];
  rows: Record<string, unknown>[];
  rowCount?: number;
  summaryTotals?: Record<string, unknown>;
}

export const superAdminAnalyticsService = {
  getDashboard(params?: {
    areaId?: string | number;
    adminId?: string | number;
    startDate?: string;
    endDate?: string;
    datePreset?: string;
  }): Promise<SuperAdminDashboardMetrics> {
    return httpClient.get<SuperAdminDashboardMetrics>(
      API_ENDPOINTS.SUPER_ADMIN.DASHBOARD,
      {
        params: {
          areaId:
            params?.areaId && params.areaId !== 'ALL'
              ? Number(params.areaId)
              : undefined,
          adminId:
            params?.adminId && params.adminId !== 'ALL'
              ? Number(params.adminId)
              : undefined,
          startDate: params?.startDate,
          endDate: params?.endDate,
          datePreset: params?.datePreset || '30D',
        },
      }
    );
  },

  async getAuditLogs(params?: {
    module?: string;
    actionType?: string;
    searchTerm?: string;
    startDate?: string;
    endDate?: string;
    limit?: number;
  }): Promise<SuperAdminAuditLog[]> {
    const res = await httpClient.get<unknown>(
      API_ENDPOINTS.SUPER_ADMIN.AUDIT_LOGS,
      {
        params: {
          module:
            params?.module && params.module !== 'ALL' ? params.module : undefined,
          actionType:
            params?.actionType && params.actionType !== 'ALL'
              ? params.actionType
              : undefined,
          searchTerm: params?.searchTerm || undefined,
          startDate: params?.startDate || undefined,
          endDate: params?.endDate || undefined,
          limit: params?.limit,
        },
      }
    );
    return unwrapListResponse<SuperAdminAuditLog>(res);
  },

  getReport(
    reportType: ReportType,
    params?: {
      areaId?: string | number;
      adminId?: string | number;
      startDate?: string;
      endDate?: string;
      datePreset?: string;
    }
  ): Promise<SuperAdminReportApiResponse> {
    return httpClient.get<SuperAdminReportApiResponse>(
      API_ENDPOINTS.SUPER_ADMIN.REPORT(reportType),
      {
        params: {
          areaId:
            params?.areaId && params.areaId !== 'ALL'
              ? Number(params.areaId)
              : undefined,
          adminId:
            params?.adminId && params.adminId !== 'ALL'
              ? Number(params.adminId)
              : undefined,
          startDate: params?.startDate,
          endDate: params?.endDate,
          datePreset: params?.datePreset || '90D',
          format: 'json',
        },
      }
    );
  },

  async downloadReportCsv(
    reportType: ReportType,
    params?: {
      areaId?: string | number;
      adminId?: string | number;
      startDate?: string;
      endDate?: string;
      datePreset?: string;
    }
  ): Promise<void> {
    const { blob, filename } = await httpClient.downloadBlob(
      API_ENDPOINTS.SUPER_ADMIN.REPORT(reportType),
      {
        params: {
          areaId:
            params?.areaId && params.areaId !== 'ALL'
              ? Number(params.areaId)
              : undefined,
          adminId:
            params?.adminId && params.adminId !== 'ALL'
              ? Number(params.adminId)
              : undefined,
          startDate: params?.startDate,
          endDate: params?.endDate,
          datePreset: params?.datePreset || '90D',
          format: 'csv',
        },
      }
    );
    triggerBlobDownload(blob, filename || `${reportType}_${Date.now()}.csv`);
  },
};
