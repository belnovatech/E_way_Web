import { OperationsSummary, ChargerStatusItem } from '../types/operations';
import { stationsApiService } from '../api/services/stations/stationsApiService';

class OperationsService {
  async getOperationsSummary(): Promise<OperationsSummary> {
    return stationsApiService.getOperationsSummary();
  }

  async getChargerStatuses(limit: number = 50): Promise<ChargerStatusItem[]> {
    return stationsApiService.getOperationsChargers(limit);
  }
}

export const operationsService = new OperationsService();
