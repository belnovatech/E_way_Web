import { httpClient } from '../../client/apiClient';
import { API_ENDPOINTS } from '../../config/apiEndpoints';
import { unwrapListResponse } from '../../utils/responseFormatter';
import { CustomerVehicle } from '../../../types/customer';
import { Vehicle } from '../../../types/dashboard';

export interface CreateVehiclePayload {
  name?: string | null;
  manufacturer?: string | null;
  model: string;
  type: string;
  licensePlate: string;
  batteryCapacityKWh?: number | null;
  connector?: string | null;
  batteryPercentage?: number | null;
  isDefault?: boolean;
  year?: number | null;
}

export type UpdateVehiclePayload = Partial<CreateVehiclePayload>;

export const customerVehiclesService = {
  async getVehicles(): Promise<CustomerVehicle[]> {
    const res = await httpClient.get<unknown>(API_ENDPOINTS.CUSTOMER.VEHICLES);
    return unwrapListResponse<CustomerVehicle>(res);
  },

  addVehicle(payload: CreateVehiclePayload): Promise<CustomerVehicle> {
    return httpClient.post<CustomerVehicle>(API_ENDPOINTS.CUSTOMER.VEHICLES, payload);
  },

  updateVehicle(
    vehicleId: string | number,
    payload: UpdateVehiclePayload
  ): Promise<CustomerVehicle> {
    return httpClient.patch<CustomerVehicle>(
      API_ENDPOINTS.CUSTOMER.VEHICLE_DETAIL(vehicleId),
      payload
    );
  },

  deleteVehicle(vehicleId: string | number): Promise<{ success?: boolean; message?: string }> {
    return httpClient.delete<{ success?: boolean; message?: string }>(
      API_ENDPOINTS.CUSTOMER.VEHICLE_DETAIL(vehicleId)
    );
  },

  setDefaultVehicle(vehicleId: string | number): Promise<CustomerVehicle> {
    return httpClient.post<CustomerVehicle>(
      API_ENDPOINTS.CUSTOMER.VEHICLE_DEFAULT(vehicleId)
    );
  },

  async getLegacyVehicles(): Promise<Vehicle[]> {
    const res = await httpClient.get<unknown>(API_ENDPOINTS.CUSTOMER.LEGACY_VEHICLES);
    return unwrapListResponse<Vehicle>(res);
  },
};
