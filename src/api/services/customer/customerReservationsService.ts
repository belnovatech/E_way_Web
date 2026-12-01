import { httpClient } from '../../client/apiClient';
import { API_ENDPOINTS } from '../../config/apiEndpoints';
import { unwrapListResponse, unwrapObjectResponse } from '../../utils/responseFormatter';
import { CustomerReservation } from '../../../types/customer';

export interface CreateReservationPayload {
  chargerId: string;
  vehicleId: number;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM (24h)
  durationMinutes: number; // 15..240
}

export const customerReservationsService = {
  async getReservations(
    status?: 'upcoming' | 'active' | 'completed' | 'cancelled'
  ): Promise<CustomerReservation[]> {
    const res = await httpClient.get<unknown>(API_ENDPOINTS.CUSTOMER.RESERVATIONS, {
      params: { status },
    });
    return unwrapListResponse<CustomerReservation>(res);
  },

  createReservation(payload: CreateReservationPayload): Promise<CustomerReservation> {
    return httpClient.post<CustomerReservation>(
      API_ENDPOINTS.CUSTOMER.RESERVATIONS,
      payload
    );
  },

  async getReservationById(reservationId: string | number): Promise<CustomerReservation> {
    const res = await httpClient.get<unknown>(
      API_ENDPOINTS.CUSTOMER.RESERVATION_DETAIL(reservationId)
    );
    return unwrapObjectResponse<CustomerReservation>(res, ['reservation']);
  },

  cancelReservation(
    reservationId: string | number
  ): Promise<{ success?: boolean; message?: string; reservation?: CustomerReservation }> {
    return httpClient.post<{
      success?: boolean;
      message?: string;
      reservation?: CustomerReservation;
    }>(API_ENDPOINTS.CUSTOMER.RESERVATION_CANCEL(reservationId));
  },
};
