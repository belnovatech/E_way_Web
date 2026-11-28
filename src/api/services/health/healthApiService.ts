import { httpClient } from '../../client/apiClient';
import { API_ENDPOINTS } from '../../config/apiEndpoints';

export interface HealthCheckResponse {
  status: string;
  database: string;
  environment: string;
}

export const healthApiService = {
  checkHealth(): Promise<HealthCheckResponse> {
    return httpClient.get<HealthCheckResponse>(API_ENDPOINTS.HEALTH.CHECK, {
      skipAuth: true,
    });
  },
};
