import { httpClient } from '../../client/apiClient';
import { API_ENDPOINTS } from '../../config/apiEndpoints';
import { unwrapListResponse } from '../../utils/responseFormatter';
import {
  SuperAdminCustomer,
  SuperAdminTransaction,
  SuperAdminSettlement,
} from '../../../super-admin/types/superAdmin';

export interface CreateSettlementPayload {
  adminId: number;
  areaId: number;
  periodStart: string;
  periodEnd: string;
  otherAdjustmentsINR?: number | string;
  notes?: string | null;
}

export interface VerifySettlementPayload {
  utrNumber: string;
  verifiedAmountINR: number;
  notes?: string | null;
}

export const superAdminFinanceService = {
  async getCustomers(params?: {
    areaId?: string | number;
    adminId?: string | number;
    searchTerm?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<SuperAdminCustomer[]> {
    const res = await httpClient.get<unknown>(
      API_ENDPOINTS.SUPER_ADMIN.CUSTOMERS,
      {
        params: {
          areaId:
            params?.areaId && params.areaId !== 'ALL'
              ? Number(params.areaId)
              : undefined,
          adminId:
            params?.adminId && params.adminId !== 'ALL'
              ? Number(params.adminId)
              : undefined,
          searchTerm: params?.searchTerm || undefined,
          status:
            params?.status && params.status !== 'ALL' ? params.status : undefined,
          limit: params?.limit,
          offset: params?.offset,
        },
      }
    );
    return unwrapListResponse<SuperAdminCustomer>(res);
  },

  async getTransactions(params?: {
    areaId?: string | number;
    adminId?: string | number;
    status?: string;
    searchTerm?: string;
    startDate?: string;
    endDate?: string;
    limit?: number;
  }): Promise<SuperAdminTransaction[]> {
    const res = await httpClient.get<unknown>(
      API_ENDPOINTS.SUPER_ADMIN.TRANSACTIONS,
      {
        params: {
          areaId:
            params?.areaId && params.areaId !== 'ALL'
              ? Number(params.areaId)
              : undefined,
          adminId:
            params?.adminId && params.adminId !== 'ALL'
              ? Number(params.adminId)
              : undefined,
          status:
            params?.status && params.status !== 'ALL' ? params.status : undefined,
          searchTerm: params?.searchTerm || undefined,
          startDate: params?.startDate || undefined,
          endDate: params?.endDate || undefined,
          limit: params?.limit,
        },
      }
    );
    return unwrapListResponse<SuperAdminTransaction>(res);
  },

  async getSettlements(params?: {
    areaId?: string | number;
    adminId?: string | number;
    status?: string;
  }): Promise<SuperAdminSettlement[]> {
    const res = await httpClient.get<unknown>(
      API_ENDPOINTS.SUPER_ADMIN.SETTLEMENTS,
      {
        params: {
          areaId:
            params?.areaId && params.areaId !== 'ALL'
              ? Number(params.areaId)
              : undefined,
          adminId:
            params?.adminId && params.adminId !== 'ALL'
              ? Number(params.adminId)
              : undefined,
          status:
            params?.status && params.status !== 'ALL' ? params.status : undefined,
        },
      }
    );
    return unwrapListResponse<SuperAdminSettlement>(res);
  },

  createSettlement(
    payload: CreateSettlementPayload
  ): Promise<SuperAdminSettlement> {
    return httpClient.post<SuperAdminSettlement>(
      API_ENDPOINTS.SUPER_ADMIN.SETTLEMENTS,
      payload
    );
  },

  verifySettlement(
    settlementId: string | number,
    payload: VerifySettlementPayload
  ): Promise<SuperAdminSettlement> {
    return httpClient.post<SuperAdminSettlement>(
      API_ENDPOINTS.SUPER_ADMIN.SETTLEMENT_VERIFY(settlementId),
      payload
    );
  },

  disputeSettlement(
    settlementId: string | number,
    notes: string
  ): Promise<SuperAdminSettlement> {
    return httpClient.post<SuperAdminSettlement>(
      API_ENDPOINTS.SUPER_ADMIN.SETTLEMENT_DISPUTE(settlementId),
      { notes }
    );
  },
};
