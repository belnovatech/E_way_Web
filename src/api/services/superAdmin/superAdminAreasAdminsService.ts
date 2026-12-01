import { httpClient } from '../../client/apiClient';
import { API_ENDPOINTS } from '../../config/apiEndpoints';
import { unwrapListResponse } from '../../utils/responseFormatter';
import { SuperAdminArea, SuperAdminAdmin } from '../../../super-admin/types/superAdmin';

export interface CreateSuperAdminPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  areaIds: number[];
  commissionRatePercent?: number | string;
  bankName?: string | null;
  accountLast4?: string | null;
  ifsc?: string | null;
}

export interface UpdateSuperAdminPayload {
  name?: string | null;
  phone?: string | null;
  commissionRatePercent?: number | string | null;
  bankName?: string | null;
  accountLast4?: string | null;
  ifsc?: string | null;
}

export const superAdminAreasAdminsService = {
  async getAreas(): Promise<SuperAdminArea[]> {
    const res = await httpClient.get<unknown>(API_ENDPOINTS.SUPER_ADMIN.AREAS);
    return unwrapListResponse<SuperAdminArea>(res);
  },

  async getAdmins(areaId?: string | number): Promise<SuperAdminAdmin[]> {
    const res = await httpClient.get<unknown>(API_ENDPOINTS.SUPER_ADMIN.ADMINS, {
      params:
        areaId && areaId !== 'ALL' ? { areaId: Number(areaId) } : undefined,
    });
    return unwrapListResponse<SuperAdminAdmin>(res);
  },

  createAdmin(payload: CreateSuperAdminPayload): Promise<SuperAdminAdmin> {
    return httpClient.post<SuperAdminAdmin>(
      API_ENDPOINTS.SUPER_ADMIN.ADMINS,
      payload
    );
  },

  updateAdmin(
    adminId: string | number,
    payload: UpdateSuperAdminPayload
  ): Promise<SuperAdminAdmin> {
    return httpClient.patch<SuperAdminAdmin>(
      API_ENDPOINTS.SUPER_ADMIN.ADMIN_DETAIL(adminId),
      payload
    );
  },

  updateAdminStatus(
    adminId: string | number,
    status: 'Active' | 'Suspended' | 'Pending' | 'active' | 'suspended' | 'pending'
  ): Promise<SuperAdminAdmin> {
    return httpClient.patch<SuperAdminAdmin>(
      API_ENDPOINTS.SUPER_ADMIN.ADMIN_STATUS(adminId),
      { status }
    );
  },

  setAdminAreas(
    adminId: string | number,
    areaIds: number[]
  ): Promise<SuperAdminAdmin> {
    return httpClient.put<SuperAdminAdmin>(
      API_ENDPOINTS.SUPER_ADMIN.ADMIN_AREAS(adminId),
      { areaIds }
    );
  },
};
