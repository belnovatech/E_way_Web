import { httpClient } from '../../client/apiClient';
import { API_ENDPOINTS } from '../../config/apiEndpoints';
import { unwrapListResponse } from '../../utils/responseFormatter';
import { AdminZone } from '../../../admin/types/admin';

export interface AdminStation {
  id: string;
  code?: string;
  name: string;
  address: string;
  city?: string;
  zoneId?: string;
  zoneCode?: string;
  lat: number;
  lng: number;
  operatingHours?: string;
  amenities?: string[];
  vehicleTypes?: string[];
  status?: string;
  totalChargers?: number;
}

export interface CreateZonePayload {
  code: string;
  name: string;
  city: string;
  state?: string;
  address?: string | null;
  operatingHours?: string;
  contactNumber?: string | null;
  powerCapacityKw?: number;
  latitude?: number | null;
  longitude?: number | null;
}

export interface UpdateZonePayload {
  name?: string | null;
  address?: string | null;
  operatingHours?: string | null;
  contactNumber?: string | null;
  powerCapacityKw?: number | null;
  status?: string | null;
}

export interface CreateStationPayload {
  name: string;
  code?: string | null;
  address: string;
  city?: string | null;
  latitude: number;
  longitude: number;
  operatingHours?: string;
  amenities?: string[];
  vehicleTypes?: string[];
}

export const adminZonesStationsService = {
  async getZones(): Promise<AdminZone[]> {
    const res = await httpClient.get<unknown>(API_ENDPOINTS.ADMIN.ZONES);
    return unwrapListResponse<AdminZone>(res);
  },

  createZone(payload: CreateZonePayload): Promise<AdminZone> {
    return httpClient.post<AdminZone>(API_ENDPOINTS.ADMIN.ZONES, payload);
  },

  getZoneById(zoneId: string | number): Promise<AdminZone> {
    return httpClient.get<AdminZone>(API_ENDPOINTS.ADMIN.ZONE_DETAIL(zoneId));
  },

  updateZone(zoneId: string | number, payload: UpdateZonePayload): Promise<AdminZone> {
    return httpClient.patch<AdminZone>(API_ENDPOINTS.ADMIN.ZONE_DETAIL(zoneId), payload);
  },

  async getStations(zoneId?: string | number): Promise<AdminStation[]> {
    const res = await httpClient.get<unknown>(API_ENDPOINTS.ADMIN.STATIONS, {
      params: zoneId ? { zoneId: Number(zoneId) } : undefined,
    });
    return unwrapListResponse<AdminStation>(res);
  },

  createStationInZone(
    zoneId: string | number,
    payload: CreateStationPayload
  ): Promise<AdminStation> {
    return httpClient.post<AdminStation>(
      API_ENDPOINTS.ADMIN.CREATE_ZONE_STATION(zoneId),
      payload
    );
  },
};
