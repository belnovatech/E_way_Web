import { httpClient } from '../../client/apiClient';
import { API_ENDPOINTS } from '../../config/apiEndpoints';
import { unwrapListResponse } from '../../utils/responseFormatter';
import {
  AdminRolePermission,
  PermissionDefinition,
  RoleStaffMember,
} from '../../../admin/types/admin';

export interface CreateRolePayload {
  name: string;
  code?: string | null;
  description: string;
  accessLevel?: string;
  permissions: string[];
}

export interface UpdateRolePayload {
  name?: string | null;
  description?: string | null;
  accessLevel?: string | null;
  permissions?: string[] | null;
  status?: 'Active' | 'Inactive' | 'active' | 'inactive' | null;
}

export const rolesPermissionsApiService = {
  async getPermissions(): Promise<PermissionDefinition[]> {
    const res = await httpClient.get<unknown>(API_ENDPOINTS.ROLES.PERMISSIONS);
    return unwrapListResponse<PermissionDefinition>(res);
  },

  async getRoles(): Promise<AdminRolePermission[]> {
    const res = await httpClient.get<unknown>(API_ENDPOINTS.ROLES.ROLES);
    return unwrapListResponse<AdminRolePermission>(res);
  },

  createRole(payload: CreateRolePayload): Promise<AdminRolePermission> {
    return httpClient.post<AdminRolePermission>(API_ENDPOINTS.ROLES.ROLES, payload);
  },

  getRoleById(roleId: string | number): Promise<AdminRolePermission> {
    return httpClient.get<AdminRolePermission>(API_ENDPOINTS.ROLES.ROLE_DETAIL(roleId));
  },

  updateRole(
    roleId: string | number,
    payload: UpdateRolePayload
  ): Promise<AdminRolePermission> {
    return httpClient.patch<AdminRolePermission>(
      API_ENDPOINTS.ROLES.ROLE_DETAIL(roleId),
      payload
    );
  },

  deleteRole(roleId: string | number): Promise<{ success?: boolean; message?: string }> {
    return httpClient.delete<{ success?: boolean; message?: string }>(
      API_ENDPOINTS.ROLES.ROLE_DETAIL(roleId)
    );
  },

  async getStaff(roleId?: string | number): Promise<RoleStaffMember[]> {
    const res = await httpClient.get<unknown>(API_ENDPOINTS.ROLES.STAFF, {
      params: roleId && roleId !== 'ALL' ? { role_id: Number(roleId) } : undefined,
    });
    return unwrapListResponse<RoleStaffMember>(res);
  },

  assignStaffRole(
    staffId: string | number,
    roleId: number
  ): Promise<RoleStaffMember> {
    return httpClient.put<RoleStaffMember>(
      API_ENDPOINTS.ROLES.STAFF_ROLE(staffId),
      { roleId }
    );
  },

  setStaffStatus(
    staffId: string | number,
    status: 'Active' | 'Inactive' | 'active' | 'inactive'
  ): Promise<RoleStaffMember> {
    return httpClient.patch<RoleStaffMember>(
      API_ENDPOINTS.ROLES.STAFF_STATUS(staffId),
      { status }
    );
  },
};
