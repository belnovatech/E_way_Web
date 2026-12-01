import { httpClient } from '../../client/apiClient';
import { API_ENDPOINTS } from '../../config/apiEndpoints';
import { unwrapListResponse } from '../../utils/responseFormatter';
import { AdminChargingSession, AdminReservation } from '../../../admin/types/admin';

export const adminSessionsReservationsService = {
  async getChargingSessions(params?: {
    status?: string;
    zoneId?: number;
    from?: string;
    to?: string;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<AdminChargingSession[]> {
    const res = await httpClient.get<unknown>(
      API_ENDPOINTS.ADMIN.CHARGING_SESSIONS,
      { params }
    );
    return unwrapListResponse<AdminChargingSession>(res);
  },

  stopSession(
    sessionId: string | number
  ): Promise<{ success?: boolean; message?: string; session?: AdminChargingSession }> {
    return httpClient.post<{
      success?: boolean;
      message?: string;
      session?: AdminChargingSession;
    }>(API_ENDPOINTS.ADMIN.CHARGING_SESSION_STOP(sessionId));
  },

  refundSession(
    sessionId: string | number,
    payload: { amountINR?: number | null; reason: string }
  ): Promise<{ success?: boolean; message?: string }> {
    return httpClient.post<{ success?: boolean; message?: string }>(
      API_ENDPOINTS.ADMIN.CHARGING_SESSION_REFUND(sessionId),
      payload
    );
  },

  async getReservations(params?: {
    status?: string;
    date?: string;
    limit?: number;
  }): Promise<AdminReservation[]> {
    const res = await httpClient.get<unknown>(API_ENDPOINTS.ADMIN.RESERVATIONS, {
      params,
    });
    return unwrapListResponse<AdminReservation>(res);
  },

  cancelReservation(
    reservationId: string | number,
    reason: string = 'Cancelled by operator'
  ): Promise<{ success?: boolean; message?: string; reservation?: AdminReservation }> {
    return httpClient.post<{
      success?: boolean;
      message?: string;
      reservation?: AdminReservation;
    }>(API_ENDPOINTS.ADMIN.RESERVATION_CANCEL(reservationId), { reason });
  },
};
