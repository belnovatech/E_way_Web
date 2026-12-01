import { httpClient } from '../../client/apiClient';
import { API_ENDPOINTS } from '../../config/apiEndpoints';
import { unwrapListResponse, unwrapObjectResponse } from '../../utils/responseFormatter';
import { EVStation, ChargingPoint } from '../../../services/stationService';
import { ChargerQRPayload } from '../../../types/charging';
import { NearbyZone } from '../../../types/dashboard';
import { OperationsSummary, ChargerStatusItem } from '../../../types/operations';

export interface StationSearchParams {
  search?: string;
  city?: string;
  centerLat?: number;
  centerLng?: number;
  radiusKm?: number;
  vehicleType?: string;
  minPowerKw?: number;
}

export const stationsApiService = {
  async getStations(params?: StationSearchParams): Promise<EVStation[]> {
    const res = await httpClient.get<unknown>(API_ENDPOINTS.STATIONS.LIST, {
      skipAuth: true,
      params: {
        search: params?.search,
        city: params?.city && params.city !== 'All' ? params.city : undefined,
        centerLat: params?.centerLat,
        centerLng: params?.centerLng,
        radiusKm: params?.radiusKm,
        vehicleType:
          params?.vehicleType && params.vehicleType !== 'All'
            ? params.vehicleType
            : undefined,
        minPowerKw: params?.minPowerKw,
      },
    });
    return unwrapListResponse<EVStation>(res);
  },

  async getStationById(
    stationId: string | number,
    params?: { lat?: number; lng?: number; vehicleType?: string }
  ): Promise<EVStation> {
    const res = await httpClient.get<unknown>(API_ENDPOINTS.STATIONS.DETAIL(stationId), {
      skipAuth: true,
      params,
    });
    return unwrapObjectResponse<EVStation>(res, ['station']);
  },

  async getStationChargers(
    stationId: string | number,
    vehicleType?: string
  ): Promise<ChargingPoint[]> {
    const res = await httpClient.get<unknown>(
      API_ENDPOINTS.STATIONS.CHARGERS(stationId),
      {
        skipAuth: true,
        params: { vehicleType },
      }
    );
    return unwrapListResponse<ChargingPoint>(res);
  },

  async validateCharger(
    chargerRef: string,
    vehicleType: string = 'car'
  ): Promise<ChargerQRPayload> {
    const raw = await httpClient.get<unknown>(
      API_ENDPOINTS.STATIONS.VALIDATE_CHARGER(chargerRef),
      {
        skipAuth: true,
        params: { vehicleType },
      }
    );
    const outer = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : null;
    const unwrapped = unwrapObjectResponse<ChargerQRPayload>(raw, ['charger']);
    if (outer && outer.success === false) {
      const serverErr = typeof outer.error === 'string' ? outer.error : undefined;
      return {
        ...(unwrapped || ({} as ChargerQRPayload)),
        isAvailable: false,
        statusText: serverErr || unwrapped?.statusText,
      };
    }
    return unwrapped;
  },

  async getNearbyZones(params?: {
    lat?: number;
    lng?: number;
    limit?: number;
  }): Promise<NearbyZone[]> {
    const res = await httpClient.get<unknown>(API_ENDPOINTS.STATIONS.NEARBY_ZONES, {
      skipAuth: true,
      params,
    });
    return unwrapListResponse<NearbyZone>(res);
  },

  getOperationsSummary(): Promise<OperationsSummary> {
    return httpClient.get<OperationsSummary>(
      API_ENDPOINTS.STATIONS.OPERATIONS_SUMMARY,
      { skipAuth: true }
    );
  },

  async getOperationsChargers(limit: number = 50): Promise<ChargerStatusItem[]> {
    const res = await httpClient.get<unknown>(
      API_ENDPOINTS.STATIONS.OPERATIONS_CHARGERS,
      {
        skipAuth: true,
        params: { limit },
      }
    );
    return unwrapListResponse<ChargerStatusItem>(res);
  },
};
