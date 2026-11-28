import { httpClient } from '../../client/apiClient';
import { API_ENDPOINTS } from '../../config/apiEndpoints';

export interface OcppHeartbeatPayload {
  chargerId: string;
}

export interface OcppMeterValuesPayload {
  sessionNumber: string;
  energyDeliveredKwh: number;
  currentSoc?: number | null;
  powerKw?: number | null;
}

export interface OcppStatusNotificationPayload {
  chargerId: string;
  status: 'Available' | 'Charging' | 'Faulted' | 'Unavailable';
  errorCode?: string | null;
  vendorErrorCode?: string | null;
  info?: string | null;
  temperatureC?: number | null;
  voltageV?: number | null;
  currentA?: number | null;
  groundLeakageMa?: number | null;
}

export const ocppGatewayApiService = {
  sendHeartbeat(
    payload: OcppHeartbeatPayload,
    chargerKey?: string
  ): Promise<Record<string, unknown>> {
    return httpClient.post<Record<string, unknown>>(
      API_ENDPOINTS.OCPP.HEARTBEAT,
      payload,
      {
        skipAuth: true,
        headers: chargerKey ? { 'x-charger-key': chargerKey } : undefined,
      }
    );
  },

  sendMeterValues(
    payload: OcppMeterValuesPayload,
    chargerKey?: string
  ): Promise<Record<string, unknown>> {
    return httpClient.post<Record<string, unknown>>(
      API_ENDPOINTS.OCPP.METER_VALUES,
      payload,
      {
        skipAuth: true,
        headers: chargerKey ? { 'x-charger-key': chargerKey } : undefined,
      }
    );
  },

  sendStatusNotification(
    payload: OcppStatusNotificationPayload,
    chargerKey?: string
  ): Promise<Record<string, unknown>> {
    return httpClient.post<Record<string, unknown>>(
      API_ENDPOINTS.OCPP.STATUS_NOTIFICATION,
      payload,
      {
        skipAuth: true,
        headers: chargerKey ? { 'x-charger-key': chargerKey } : undefined,
      }
    );
  },
};
