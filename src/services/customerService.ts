import {
  CustomerDashboardData,
  CustomerProfile,
  CustomerVehicle,
  CustomerReservation,
  ChargingHistoryItem,
  WalletTransaction,
  CustomerNotification,
  SupportTicket,
} from '../types/customer';
import {
  customerProfileService,
  CustomerSettings,
} from '../api/services/customer/customerProfileService';
import { customerVehiclesService } from '../api/services/customer/customerVehiclesService';
import { customerReservationsService } from '../api/services/customer/customerReservationsService';
import {
  customerHistoryService,
  ChargingHistoryQueryParams,
} from '../api/services/customer/customerHistoryService';
import { customerSupportService } from '../api/services/customer/customerSupportService';
import { notificationsApiService } from '../api/services/notifications/notificationsApiService';
import { walletApiService } from '../api/services/wallet/walletApiService';
import { authoritativeWalletService } from './walletService';
import { chargingNotificationService } from './chargingNotificationService';

function parseStartTimeFromSlot(slot?: string): string {
  if (!slot) return '14:00';
  const match24 = slot.match(/([01]\d|2[0-3]):[0-5]\d/);
  if (match24 && !/am|pm/i.test(slot)) {
    return match24[0];
  }
  const match12 = slot.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (match12) {
    let h = parseInt(match12[1], 10);
    const m = match12[2];
    const mer = match12[3].toUpperCase();
    if (mer === 'PM' && h < 12) h += 12;
    if (mer === 'AM' && h === 12) h = 0;
    return `${String(h).padStart(2, '0')}:${m}`;
  }
  return '14:00';
}

class CustomerService {
  async getDashboardData(coords?: { lat?: number; lng?: number }): Promise<CustomerDashboardData> {
    const data = await customerProfileService.getDashboard(coords);
    authoritativeWalletService.hydrateBalance(data.walletBalance);
    return data;
  }

  async getProfile(): Promise<CustomerProfile> {
    const profile = await customerProfileService.getProfile();
    authoritativeWalletService.hydrateBalance(profile.walletBalance);
    sessionStorage.setItem('vg_customer_profile', JSON.stringify(profile));
    return profile;
  }

  async updateProfile(updates: Partial<CustomerProfile>): Promise<CustomerProfile> {
    const updated = await customerProfileService.updateProfile({
      name: updates.name,
      email: updates.email === '' ? null : updates.email,
      city: updates.city,
      state: updates.state,
    });
    sessionStorage.setItem('vg_customer_profile', JSON.stringify(updated));
    return updated;
  }

  async getSettings(): Promise<CustomerSettings> {
    return customerProfileService.getSettings();
  }

  async updateSettings(updates: Partial<CustomerSettings>): Promise<CustomerSettings> {
    return customerProfileService.updateSettings(updates);
  }

  async getVehicles(): Promise<CustomerVehicle[]> {
    return customerVehiclesService.getVehicles();
  }

  async addVehicle(veh: Omit<CustomerVehicle, 'id'>): Promise<CustomerVehicle> {
    return customerVehiclesService.addVehicle({
      name: veh.name || veh.model,
      manufacturer: veh.manufacturer || null,
      model: veh.model,
      type: veh.type,
      licensePlate: veh.licensePlate,
      batteryCapacityKWh: veh.batteryCapacityKWh ?? null,
      connector: veh.connector ?? null,
      batteryPercentage: veh.batteryPercentage ?? 100,
      isDefault: veh.isDefault ?? false,
      year: veh.year ?? null,
    });
  }

  async updateVehicle(
    id: string,
    updates: Partial<CustomerVehicle>
  ): Promise<CustomerVehicle> {
    return customerVehiclesService.updateVehicle(id, {
      name: updates.name,
      manufacturer: updates.manufacturer,
      model: updates.model,
      type: updates.type,
      licensePlate: updates.licensePlate,
      batteryCapacityKWh: updates.batteryCapacityKWh,
      connector: updates.connector,
      batteryPercentage: updates.batteryPercentage,
      isDefault: updates.isDefault,
      year: updates.year,
    });
  }

  async deleteVehicle(id: string): Promise<boolean> {
    await customerVehiclesService.deleteVehicle(id);
    return true;
  }

  async setPrimaryVehicle(id: string): Promise<boolean> {
    await customerVehiclesService.setDefaultVehicle(id);
    return true;
  }

  async getReservations(
    status?: 'upcoming' | 'active' | 'completed' | 'cancelled'
  ): Promise<CustomerReservation[]> {
    return customerReservationsService.getReservations(status);
  }

  async getReservationById(id: string): Promise<CustomerReservation> {
    return customerReservationsService.getReservationById(id);
  }

  async createReservation(
    res: Omit<CustomerReservation, 'id' | 'status'>
  ): Promise<CustomerReservation> {
    let vehicleId = res.vehicleId ? Number(res.vehicleId) : 0;
    if (!vehicleId) {
      const vehicles = await this.getVehicles();
      const target =
        vehicles.find(
          (v) =>
            (res.vehiclePlate && v.licensePlate === res.vehiclePlate) ||
            (res.vehicleName && v.name === res.vehicleName)
        ) ||
        vehicles.find((v) => v.isDefault) ||
        vehicles[0];
      if (!target) {
        throw new Error('Please add a vehicle in My Vehicles before making a reservation.');
      }
      vehicleId = Number(target.id);
    }

    const chargerId = res.chargerId || res.chargerCode || '';
    if (!chargerId) {
      throw new Error('Please select a charger to reserve.');
    }

    const startTime = res.startTime || parseStartTimeFromSlot(res.timeSlot);
    const created = await customerReservationsService.createReservation({
      chargerId,
      vehicleId,
      date: res.date,
      startTime,
      durationMinutes: res.durationMinutes || 30,
    });

    window.dispatchEvent(new CustomEvent('powergrid_notifications_updated'));
    return created;
  }

  async cancelReservation(id: string): Promise<boolean> {
    await customerReservationsService.cancelReservation(id);
    window.dispatchEvent(new CustomEvent('powergrid_notifications_updated'));
    return true;
  }

  async getChargingHistory(
    params?: ChargingHistoryQueryParams
  ): Promise<ChargingHistoryItem[]> {
    return customerHistoryService.getChargingHistory(params);
  }

  async getWalletTransactions(): Promise<WalletTransaction[]> {
    await authoritativeWalletService.syncFromBackend();
    return authoritativeWalletService.toWalletTransactions();
  }

  async addMoney(
    amountINR: number,
    methodType: 'upi' | 'card' | 'netbanking' = 'upi'
  ): Promise<{ balance: number; transaction: WalletTransaction }> {
    const intent = await walletApiService.createTopupIntent(amountINR);
    const verification = await walletApiService.confirmTopup({
      paymentId: Number(intent.id),
      methodType,
    });
    const { balance, record } = await authoritativeWalletService.syncAfterTopup(
      verification
    );
    window.dispatchEvent(new CustomEvent('powergrid_notifications_updated'));
    return {
      balance,
      transaction: {
        id: record.id,
        type: record.type,
        title: record.title,
        description: record.description,
        amountINR: record.amountINR,
        date: record.date,
        status: record.status,
        balanceAfterINR: record.balanceAfterINR,
        paymentMethod: record.paymentMethod,
      },
    };
  }

  async getNotifications(params?: {
    unreadOnly?: boolean;
    limit?: number;
  }): Promise<CustomerNotification[]> {
    const [res, localTelemetryNotifs] = await Promise.all([
      notificationsApiService.getNotifications(params).catch(() => ({ items: [] })),
      Promise.resolve(chargingNotificationService.getLocalNotifications()),
    ]);
    const serverItems = res?.items || [];
    const merged = [...localTelemetryNotifs, ...serverItems];
    // Deduplicate by id
    const seen = new Set<string>();
    const unique = merged.filter((n) => {
      if (seen.has(n.id)) return false;
      seen.add(n.id);
      return true;
    });
    if (params?.unreadOnly) {
      return unique.filter((n) => !n.isRead);
    }
    return unique;
  }

  async markNotificationAsRead(id: string): Promise<void> {
    if (id.startsWith('telemetry_')) {
      chargingNotificationService.markLocalNotificationRead(id);
    } else {
      await notificationsApiService.markRead(id).catch(() => {});
    }
    window.dispatchEvent(new CustomEvent('powergrid_notifications_updated'));
  }

  async markAllNotificationsAsRead(): Promise<void> {
    chargingNotificationService.markAllLocalRead();
    await notificationsApiService.markAllRead().catch(() => {});
    window.dispatchEvent(new CustomEvent('powergrid_notifications_updated'));
  }

  async getSupportTickets(): Promise<SupportTicket[]> {
    return customerSupportService.getTickets();
  }

  async createSupportTicket(data: {
    subject: string;
    category: string;
    description: string;
    stationName?: string;
    stationId?: number;
    chargerId?: string;
  }): Promise<SupportTicket> {
    return customerSupportService.createTicket({
      subject: data.subject,
      category: data.category,
      description: data.description,
      stationName: data.stationName || null,
      stationId: data.stationId ?? null,
      chargerId: data.chargerId || null,
    });
  }

  async addTicketReply(ticketId: string, message: string): Promise<SupportTicket> {
    return customerSupportService.replyTicket(ticketId, message);
  }

  async updateTicketStatus(
    ticketId: string,
    status: SupportTicket['status']
  ): Promise<SupportTicket> {
    const normalized: 'Resolved' | 'Closed' =
      status === 'Closed' ? 'Closed' : 'Resolved';
    return customerSupportService.updateTicketStatus(ticketId, normalized);
  }
}

export const customerService = new CustomerService();
