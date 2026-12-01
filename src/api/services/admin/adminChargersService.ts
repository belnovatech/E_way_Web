import { httpClient } from '../../client/apiClient';
import { API_ENDPOINTS } from '../../config/apiEndpoints';
import { unwrapListResponse } from '../../utils/responseFormatter';
import { AdminChargingPoint } from '../../../admin/types/admin';

export interface CreateChargingPointPayload {
  stationId?: number | null;
  zoneId?: number | null;
  zoneCode?: string | null;
  pointCode?: string | null;
  chargerNumber?: number | string | null;
  type?: string;
  powerKw: number | string;
  connectorType?: string;
  ocppId?: string | null;
  displayName?: string | null;
}

export interface UpdateChargingPointPayload {
  status?: string | null;
  powerKw?: number | string | null;
  connectorType?: string | null;
  ocppId?: string | null;
  displayName?: string | null;
  type?: string | null;
}

export const adminChargersService = {
  async getChargingPoints(params?: {
    zoneId?: number;
    stationId?: number;
    status?: string;
  }): Promise<AdminChargingPoint[]> {
    const res = await httpClient.get<unknown>(API_ENDPOINTS.ADMIN.CHARGING_POINTS, {
      params,
    });
    return unwrapListResponse<AdminChargingPoint>(res);
  },

  createChargingPoint(
    payload: CreateChargingPointPayload
  ): Promise<AdminChargingPoint> {
    return httpClient.post<AdminChargingPoint>(
      API_ENDPOINTS.ADMIN.CHARGING_POINTS,
      payload
    );
  },

  getChargingPointById(pointId: string | number): Promise<AdminChargingPoint> {
    return httpClient.get<AdminChargingPoint>(
      API_ENDPOINTS.ADMIN.CHARGING_POINT_DETAIL(pointId)
    );
  },

  updateChargingPoint(
    pointId: string | number,
    payload: UpdateChargingPointPayload
  ): Promise<AdminChargingPoint> {
    return httpClient.patch<AdminChargingPoint>(
      API_ENDPOINTS.ADMIN.CHARGING_POINT_DETAIL(pointId),
      payload
    );
  },

  deleteChargingPoint(
    pointId: string | number
  ): Promise<{ success?: boolean; message?: string }> {
    return httpClient.delete<{ success?: boolean; message?: string }>(
      API_ENDPOINTS.ADMIN.CHARGING_POINT_DETAIL(pointId)
    );
  },
};
