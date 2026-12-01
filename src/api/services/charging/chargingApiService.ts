import { httpClient } from '../../client/apiClient';
import { API_ENDPOINTS } from '../../config/apiEndpoints';
import { ChargingSession, ChargingSummaryData } from '../../../types/charging';

export interface StartChargingPayload {
  chargerId: string;
  vehicleId?: number | null;
  reservationId?: number | null;
}

export const chargingApiService = {
  startSession(
    payload: StartChargingPayload,
    idempotencyKey?: string
  ): Promise<ChargingSession> {
    return httpClient.post<ChargingSession>(API_ENDPOINTS.CHARGING.SESSIONS, payload, {
      headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : undefined,
    });
  },

  getActiveSession(): Promise<ChargingSession | null> {
    return httpClient.get<ChargingSession | null>(
      API_ENDPOINTS.CHARGING.ACTIVE_SESSION
    );
  },

  getSessionById(sessionId: string | number): Promise<ChargingSession> {
    return httpClient.get<ChargingSession>(
      API_ENDPOINTS.CHARGING.SESSION_DETAIL(sessionId)
    );
  },

  stopSession(
    sessionId: string | number,
    idempotencyKey?: string
  ): Promise<ChargingSummaryData> {
    return httpClient.post<ChargingSummaryData>(
      API_ENDPOINTS.CHARGING.STOP_SESSION(sessionId),
      undefined,
      {
        headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : undefined,
      }
    );
  },
};
