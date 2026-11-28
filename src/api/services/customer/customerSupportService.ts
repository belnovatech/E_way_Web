import { httpClient } from '../../client/apiClient';
import { API_ENDPOINTS } from '../../config/apiEndpoints';
import { unwrapListResponse } from '../../utils/responseFormatter';
import { SupportTicket } from '../../../types/customer';

export interface CreateSupportTicketPayload {
  subject: string;
  category: string;
  description: string;
  stationName?: string | null;
  stationId?: number | null;
  chargerId?: string | null;
}

export const customerSupportService = {
  async getTickets(): Promise<SupportTicket[]> {
    const res = await httpClient.get<unknown>(API_ENDPOINTS.CUSTOMER.SUPPORT_TICKETS);
    return unwrapListResponse<SupportTicket>(res);
  },

  createTicket(payload: CreateSupportTicketPayload): Promise<SupportTicket> {
    return httpClient.post<SupportTicket>(
      API_ENDPOINTS.CUSTOMER.SUPPORT_TICKETS,
      payload
    );
  },

  replyTicket(ticketId: string | number, message: string): Promise<SupportTicket> {
    return httpClient.post<SupportTicket>(
      API_ENDPOINTS.CUSTOMER.SUPPORT_TICKET_REPLIES(ticketId),
      { message }
    );
  },

  updateTicketStatus(
    ticketId: string | number,
    status: 'Resolved' | 'Closed' | 'resolved' | 'closed'
  ): Promise<SupportTicket> {
    return httpClient.patch<SupportTicket>(
      API_ENDPOINTS.CUSTOMER.SUPPORT_TICKET_DETAIL(ticketId),
      { status }
    );
  },
};
