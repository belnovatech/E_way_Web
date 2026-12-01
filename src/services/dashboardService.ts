import { DashboardSummary, NearbyZone } from '../types/dashboard';
import { customerProfileService } from '../api/services/customer/customerProfileService';
import { stationsApiService } from '../api/services/stations/stationsApiService';
import { walletApiService } from '../api/services/wallet/walletApiService';

class DashboardService {
  async getDashboardSummary(): Promise<DashboardSummary> {
    return customerProfileService.getLegacyDashboardSummary();
  }

  async getNearbyZones(params?: {
    lat?: number;
    lng?: number;
    limit?: number;
  }): Promise<NearbyZone[]> {
    return stationsApiService.getNearbyZones(params);
  }

  async getWalletBalance(): Promise<number> {
    const res = await walletApiService.getBalance();
    return res.balance ?? res.balanceINR ?? 0;
  }
}

export const dashboardService = new DashboardService();
