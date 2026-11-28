import { httpClient } from '../../client/apiClient';
import { API_ENDPOINTS } from '../../config/apiEndpoints';
import { unwrapListResponse } from '../../utils/responseFormatter';
import {
  AdminFieldEngineer,
  AdminMaintenanceTicket,
} from '../../../admin/types/admin';

export interface CreateMaintenanceTicketPayload {
  chargerId: string;
  faultCode?: string | null;
  issueDescription: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  priority?: 'P1' | 'P2' | 'P3' | 'P4' | null;
  slaMinutes?: number | null;
  notes?: string | null;
}

export interface UpdateMaintenanceTicketPayload {
  severity?: 'Critical' | 'High' | 'Medium' | 'Low' | null;
  priority?: 'P1' | 'P2' | 'P3' | 'P4' | null;
  slaMinutes?: number | null;
  issueDescription?: string | null;
  notes?: string | null;
}

export const adminMaintenanceService = {
  async getFieldEngineers(): Promise<AdminFieldEngineer[]> {
    const res = await httpClient.get<unknown>(API_ENDPOINTS.ADMIN.FIELD_ENGINEERS);
    return unwrapListResponse<AdminFieldEngineer>(res);
  },

  setEngineerStatus(
    engineerId: string | number,
    status: string
  ): Promise<AdminFieldEngineer> {
    return httpClient.patch<AdminFieldEngineer>(
      API_ENDPOINTS.ADMIN.FIELD_ENGINEER_DETAIL(engineerId),
      { status }
    );
  },

  async getMaintenanceTickets(params?: {
    status?: string;
    severity?: string;
  }): Promise<AdminMaintenanceTicket[]> {
    const res = await httpClient.get<unknown>(
      API_ENDPOINTS.ADMIN.MAINTENANCE_TICKETS,
      { params }
    );
    return unwrapListResponse<AdminMaintenanceTicket>(res);
  },

  createMaintenanceTicket(
    payload: CreateMaintenanceTicketPayload
  ): Promise<AdminMaintenanceTicket> {
    return httpClient.post<AdminMaintenanceTicket>(
      API_ENDPOINTS.ADMIN.MAINTENANCE_TICKETS,
      payload
    );
  },

  getMaintenanceTicketById(ticketId: string | number): Promise<AdminMaintenanceTicket> {
    return httpClient.get<AdminMaintenanceTicket>(
      API_ENDPOINTS.ADMIN.MAINTENANCE_TICKET_DETAIL(ticketId)
    );
  },

  updateMaintenanceTicket(
    ticketId: string | number,
    payload: UpdateMaintenanceTicketPayload
  ): Promise<AdminMaintenanceTicket> {
    return httpClient.patch<AdminMaintenanceTicket>(
      API_ENDPOINTS.ADMIN.MAINTENANCE_TICKET_DETAIL(ticketId),
      payload
    );
  },

  assignTicket(
    ticketId: string | number,
    payload: {
      engineerId?: number | null;
      engineerCode?: string | null;
      technicianId?: string | null;
    }
  ): Promise<AdminMaintenanceTicket> {
    return httpClient.post<AdminMaintenanceTicket>(
      API_ENDPOINTS.ADMIN.MAINTENANCE_TICKET_ASSIGN(ticketId),
      payload
    );
  },

  addTicketNote(
    ticketId: string | number,
    note: string
  ): Promise<AdminMaintenanceTicket> {
    return httpClient.post<AdminMaintenanceTicket>(
      API_ENDPOINTS.ADMIN.MAINTENANCE_TICKET_NOTES(ticketId),
      { note }
    );
  },

  resolveTicket(
    ticketId: string | number,
    resolutionNotes: string,
    returnToService: boolean = true
  ): Promise<AdminMaintenanceTicket> {
    return httpClient.post<AdminMaintenanceTicket>(
      API_ENDPOINTS.ADMIN.MAINTENANCE_TICKET_RESOLVE(ticketId),
      { resolutionNotes, returnToService }
    );
  },
};
