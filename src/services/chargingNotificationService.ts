/**
 * Charging Telemetry Notification Engine
 * Tracks live battery SoC thresholds: 15%, 30%, 45%, 60%, 75%, 80%, 90%, 100%
 * Deduplicates per session and persists into the Customer Notification feed.
 */

import { CustomerNotification } from '../types/customer';

export const CHARGING_THRESHOLDS = [15, 30, 45, 60, 75, 80, 90, 100] as const;

export interface ThresholdNotificationConfig {
  threshold: number;
  title: string;
  message: (battery: number, vehicleName?: string) => string;
  type: 'charging';
}

const THRESHOLD_CONFIGS: Record<number, { title: string; message: (_b: number, v?: string) => string }> = {
  15: {
    title: 'Charging Initialized · 15%',
    message: (_b, v) => `Your vehicle${v ? ` (${v})` : ''} has reached 15% charging. Energy delivery is stable.`,
  },
  30: {
    title: 'Charging Progress · 30%',
    message: (_b, v) => `Your vehicle${v ? ` (${v})` : ''} has reached 30% charging.`,
  },
  45: {
    title: 'Charging Progress · 45%',
    message: (_b, v) => `Your vehicle${v ? ` (${v})` : ''} has reached 45% charging. Approaching half capacity.`,
  },
  60: {
    title: 'Charging Progress · 60%',
    message: (_b, v) => `Your vehicle${v ? ` (${v})` : ''} has reached 60% charging.`,
  },
  75: {
    title: 'Charging Progress · 75%',
    message: (_b, v) => `Your vehicle${v ? ` (${v})` : ''} has reached 75% charging. Ideal for everyday commute.`,
  },
  80: {
    title: 'Optimal Battery Level · 80%',
    message: (_b, v) => `Your vehicle${v ? ` (${v})` : ''} has reached 80%. Charging is progressing well. Recommended for battery longevity.`,
  },
  90: {
    title: 'Almost Charged · 90%',
    message: (_b, v) => `Your vehicle${v ? ` (${v})` : ''} has reached 90%. Your vehicle is almost charged.`,
  },
  100: {
    title: 'Charging Completed · 100%',
    message: (_b, _v) => `Charging completed successfully. Full range unlocked. Please disconnect the charging connector.`,
  },
};

const STORAGE_KEY_NOTIFIED = 'vg_notified_thresholds_v1';
const STORAGE_KEY_LOCAL_NOTIFS = 'vg_telemetry_notifications_v1';

class ChargingNotificationService {
  private notifiedMap: Map<string, Set<number>> = new Map();

  constructor() {
    this.restoreCache();
  }

  private restoreCache() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_NOTIFIED);
      if (stored) {
        const parsed: Record<string, number[]> = JSON.parse(stored);
        for (const [sessionId, thresholds] of Object.entries(parsed)) {
          this.notifiedMap.set(sessionId, new Set(thresholds));
        }
      }
    } catch {
      this.notifiedMap = new Map();
    }
  }

  private persistCache() {
    try {
      const obj: Record<string, number[]> = {};
      for (const [sessionId, set] of this.notifiedMap.entries()) {
        obj[sessionId] = Array.from(set);
      }
      localStorage.setItem(STORAGE_KEY_NOTIFIED, JSON.stringify(obj));
    } catch {
      // ignore
    }
  }

  /**
   * Process incoming live telemetry from active charging session.
   * Emits notifications if new thresholds are crossed.
   */
  public processTelemetry(params: {
    sessionId: string;
    batteryPercentage: number;
    vehicleName?: string;
    stationName?: string;
  }): CustomerNotification[] {
    const { sessionId, batteryPercentage, vehicleName } = params;
    if (!sessionId || typeof batteryPercentage !== 'number') return [];

    let notifiedSet = this.notifiedMap.get(sessionId);
    if (!notifiedSet) {
      notifiedSet = new Set<number>();
      this.notifiedMap.set(sessionId, notifiedSet);
    }

    const newNotifications: CustomerNotification[] = [];

    for (const threshold of CHARGING_THRESHOLDS) {
      if (batteryPercentage >= threshold && !notifiedSet.has(threshold)) {
        notifiedSet.add(threshold);

        const config = THRESHOLD_CONFIGS[threshold];
        const notification: CustomerNotification = {
          id: `telemetry_${sessionId}_${threshold}_${Date.now()}`,
          title: config.title,
          message: config.message(batteryPercentage, vehicleName),
          type: 'charging',
          timestamp: new Date().toISOString(),
          isRead: false,
          targetRoute: '/customer/charging',
        };

        newNotifications.push(notification);
        this.storeNotification(notification);
      }
    }

    if (newNotifications.length > 0) {
      this.persistCache();
      // Dispatch browser and custom events for instant header / panel updates
      window.dispatchEvent(new CustomEvent('powergrid_notifications_updated'));
      window.dispatchEvent(
        new CustomEvent('voltgrid_charging_threshold_alert', {
          detail: { notifications: newNotifications },
        })
      );
    }

    return newNotifications;
  }

  private storeNotification(notif: CustomerNotification) {
    try {
      const existing = this.getLocalNotifications();
      const updated = [notif, ...existing.filter((n) => n.id !== notif.id)].slice(0, 50);
      localStorage.setItem(STORAGE_KEY_LOCAL_NOTIFS, JSON.stringify(updated));
    } catch {
      // ignore
    }
  }

  public getLocalNotifications(): CustomerNotification[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_LOCAL_NOTIFS);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  public markLocalNotificationRead(id: string) {
    try {
      const list = this.getLocalNotifications().map((n) =>
        n.id === id ? { ...n, isRead: true } : n
      );
      localStorage.setItem(STORAGE_KEY_LOCAL_NOTIFS, JSON.stringify(list));
      window.dispatchEvent(new CustomEvent('powergrid_notifications_updated'));
    } catch {
      // ignore
    }
  }

  public markAllLocalRead() {
    try {
      const list = this.getLocalNotifications().map((n) => ({ ...n, isRead: true }));
      localStorage.setItem(STORAGE_KEY_LOCAL_NOTIFS, JSON.stringify(list));
      window.dispatchEvent(new CustomEvent('powergrid_notifications_updated'));
    } catch {
      // ignore
    }
  }
}

export const chargingNotificationService = new ChargingNotificationService();
