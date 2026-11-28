import { httpClient } from '../../client/apiClient';
import { API_ENDPOINTS } from '../../config/apiEndpoints';
import { unwrapListResponse } from '../../utils/responseFormatter';
import { AdminTariffPlan, AdminWalletTransaction } from '../../../admin/types/admin';

export interface CreateTariffPayload {
  name?: string | null;
  vehicleType: string;
  zoneCode?: string | null;
  zoneId?: number | null;
  pricingType?: string;
  ratePerKWhINR: number | string;
  peakRatePerKWhINR?: number | string | null;
  peakHoursWindow?: string | null;
  offPeakRateINR?: number | string | null;
  serviceFeeINR?: number | string;
  taxGstPercent?: number | string;
  minChargeINR?: number | string;
  idleFeePerMinuteINR?: number | string;
  parkingFeePerHourINR?: number | string;
  reservationSlotFeeINR?: number | string;
  effectiveFrom: string;
  effectiveTo?: string | null;
  priority?: number;
  status?: string;
}

export type UpdateTariffPayload = Partial<
  Omit<CreateTariffPayload, 'vehicleType' | 'zoneCode' | 'zoneId'>
>;

export interface WalletAdjustmentPayload {
  customerId: number;
  direction: 'credit' | 'debit';
  amountINR: number;
  reason: string;
}

export const adminPricingWalletService = {
  async getTariffs(): Promise<AdminTariffPlan[]> {
    const res = await httpClient.get<unknown>(API_ENDPOINTS.ADMIN.TARIFFS);
    return unwrapListResponse<AdminTariffPlan>(res);
  },

  createTariff(payload: CreateTariffPayload): Promise<AdminTariffPlan> {
    return httpClient.post<AdminTariffPlan>(API_ENDPOINTS.ADMIN.TARIFFS, payload);
  },

  updateTariff(
    tariffId: string | number,
    payload: UpdateTariffPayload
  ): Promise<AdminTariffPlan> {
    return httpClient.patch<AdminTariffPlan>(
      API_ENDPOINTS.ADMIN.TARIFF_DETAIL(tariffId),
      payload
    );
  },

  deleteTariff(tariffId: string | number): Promise<{ success?: boolean; message?: string }> {
    return httpClient.delete<{ success?: boolean; message?: string }>(
      API_ENDPOINTS.ADMIN.TARIFF_DETAIL(tariffId)
    );
  },

  async getWalletTransactions(params?: {
    type?: string;
    status?: string;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<AdminWalletTransaction[]> {
    const res = await httpClient.get<unknown>(
      API_ENDPOINTS.ADMIN.WALLET_TRANSACTIONS,
      { params }
    );
    return unwrapListResponse<AdminWalletTransaction>(res);
  },

  adjustWallet(payload: WalletAdjustmentPayload): Promise<AdminWalletTransaction> {
    return httpClient.post<AdminWalletTransaction>(
      API_ENDPOINTS.ADMIN.WALLET_ADJUSTMENTS,
      payload
    );
  },
};
