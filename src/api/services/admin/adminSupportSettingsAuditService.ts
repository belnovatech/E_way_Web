import { httpClient } from '../../client/apiClient';
import { API_ENDPOINTS } from '../../config/apiEndpoints';
import { unwrapListResponse } from '../../utils/responseFormatter';
import { AdminAuditLog } from '../../../admin/types/admin';
import { SupportTicket } from '../../../types/customer';

export interface AdminSystemSettings {
  networkName: string;
  autoLoadShedding: boolean;
  adminSessionTimeoutMins: number;
  reservationGraceMinutes: number;
  otpResendCooldownSeconds?: number;
}

export interface AdminSupportTicket extends SupportTicket {
  ticketNumber?: string;
  customerName?: string;
  customerId?: string;
  assignedTo?: string | null;
}

export const adminSupportSettingsAuditService = {
  async getAuditLogs(params?: {
    module?: string;
    actionType?: string;
    search?: string;
    from?: string;
    to?: string;
    limit?: number;
  }): Promise<AdminAuditLog[]> {
    const res = await httpClient.get<unknown>(API_ENDPOINTS.ADMIN.AUDIT_LOGS, {
      params,
    });
    return unwrapListResponse<AdminAuditLog>(res);
  },

  getSettings(): Promise<AdminSystemSettings> {
    return httpClient.get<AdminSystemSettings>(API_ENDPOINTS.ADMIN.SETTINGS);
  },

  updateSettings(
    payload: Partial<AdminSystemSettings>
  ): Promise<AdminSystemSettings> {
    return httpClient.put<AdminSystemSettings>(API_ENDPOINTS.ADMIN.SETTINGS, payload);
  },

  async getSupportTickets(status?: string): Promise<AdminSupportTicket[]> {
    const res = await httpClient.get<unknown>(API_ENDPOINTS.ADMIN.SUPPORT_TICKETS, {
      params: status && status !== 'ALL' ? { status } : undefined,
    });
    return unwrapListResponse<AdminSupportTicket>(res);
  },

  replySupportTicket(
    ticketId: string | number,
    note: string
  ): Promise<AdminSupportTicket> {
    return httpClient.post<AdminSupportTicket>(
      API_ENDPOINTS.ADMIN.SUPPORT_TICKET_REPLIES(ticketId),
      { note }
    );
  },

  updateSupportTicket(
    ticketId: string | number,
    payload: { status?: string | null; assignToMe?: boolean }
  ): Promise<AdminSupportTicket> {
    return httpClient.patch<AdminSupportTicket>(
      API_ENDPOINTS.ADMIN.SUPPORT_TICKET_DETAIL(ticketId),
      payload
    );
  },
};
