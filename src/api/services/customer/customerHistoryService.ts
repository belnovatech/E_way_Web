import { httpClient } from '../../client/apiClient';
import { API_ENDPOINTS } from '../../config/apiEndpoints';
import { unwrapListResponse } from '../../utils/responseFormatter';
import { ChargingHistoryItem } from '../../../types/customer';

export interface ChargingHistoryQueryParams {
  status?: string;
  from?: string;
  to?: string;
  vehicleId?: number;
  search?: string;
  limit?: number;
  offset?: number;
}

export const customerHistoryService = {
  async getChargingHistory(
    params?: ChargingHistoryQueryParams
  ): Promise<ChargingHistoryItem[]> {
    const res = await httpClient.get<unknown>(
      API_ENDPOINTS.CUSTOMER.CHARGING_HISTORY,
      { params: params as Record<string, string | number | undefined> }
    );
    return unwrapListResponse<ChargingHistoryItem>(res);
  },
};
