import { httpClient } from '../../client/apiClient';
import { API_ENDPOINTS } from '../../config/apiEndpoints';
import { unwrapListResponse } from '../../utils/responseFormatter';
import { CustomerNotification } from '../../../types/customer';

export interface NotificationsListResponse {
  items: CustomerNotification[];
  unreadCount: number;
}

export const notificationsApiService = {
  async getNotifications(params?: {
    unreadOnly?: boolean;
    limit?: number;
  }): Promise<NotificationsListResponse> {
    const res = await httpClient.get<unknown>(API_ENDPOINTS.NOTIFICATIONS.LIST, {
      params,
    });
    if (typeof res === 'object' && res !== null && !Array.isArray(res)) {
      const obj = res as Record<string, unknown>;
      const items = unwrapListResponse<CustomerNotification>(obj);
      const unreadCount =
        typeof obj.unreadCount === 'number'
          ? obj.unreadCount
          : items.filter((n) => !n.isRead).length;
      return { items, unreadCount };
    }
    const items = unwrapListResponse<CustomerNotification>(res);
    return {
      items,
      unreadCount: items.filter((n) => !n.isRead).length,
    };
  },

  markRead(notificationId: string | number): Promise<{ success?: boolean }> {
    return httpClient.post<{ success?: boolean }>(
      API_ENDPOINTS.NOTIFICATIONS.MARK_READ(notificationId)
    );
  },

  markAllRead(): Promise<{ success?: boolean }> {
    return httpClient.post<{ success?: boolean }>(
      API_ENDPOINTS.NOTIFICATIONS.READ_ALL
    );
  },
};
