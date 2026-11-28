import { httpClient } from '../../client/apiClient';
import { API_ENDPOINTS } from '../../config/apiEndpoints';
import { unwrapListResponse } from '../../utils/responseFormatter';
import { AdminUser, AdminVehicle } from '../../../admin/types/admin';

export const adminUsersVehiclesService = {
  async getUsers(params?: {
    search?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<AdminUser[]> {
    const res = await httpClient.get<unknown>(API_ENDPOINTS.ADMIN.USERS, { params });
    return unwrapListResponse<AdminUser>(res);
  },

  setUserStatus(
    userId: string | number,
    status: string,
    reason?: string | null
  ): Promise<AdminUser> {
    return httpClient.patch<AdminUser>(API_ENDPOINTS.ADMIN.USER_STATUS(userId), {
      status,
      reason: reason || null,
    });
  },

  async getVehicles(params?: {
    search?: string;
    type?: string;
  }): Promise<AdminVehicle[]> {
    const res = await httpClient.get<unknown>(API_ENDPOINTS.ADMIN.VEHICLES, {
      params,
    });
    return unwrapListResponse<AdminVehicle>(res);
  },

  verifyVehicle(
    vehicleId: string | number,
    isVerified: boolean = true
  ): Promise<AdminVehicle> {
    return httpClient.patch<AdminVehicle>(
      API_ENDPOINTS.ADMIN.VEHICLE_VERIFY(vehicleId),
      { isVerified }
    );
  },
};
