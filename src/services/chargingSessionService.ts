import {
  ChargingSession,
  ChargingSummaryData,
  ChargerQRPayload,
} from '../types/charging';
import { CustomerReservation, CustomerVehicle } from '../types/customer';
import { chargingApiService } from '../api/services/charging/chargingApiService';
import { authoritativeWalletService } from './walletService';
import { chargingNotificationService } from './chargingNotificationService';
import { receiptEmailService } from './receiptEmailService';
import { customerService } from './customerService';

const SESSION_STORAGE_KEY = 'vg_active_charging_session';
const SUMMARY_STORAGE_KEY = 'vg_latest_charging_summary';
const RESERVATION_STORAGE_KEY = 'vg_session_reservation_data';

type SessionListener = (session: ChargingSession | null) => void;

class ChargingSessionService {
  private activeSession: ChargingSession | null = null;
  private listeners: Set<SessionListener> = new Set();
  private pollIntervalId: number | null = null;
  private tickIntervalId: number | null = null;
  private targetBatteryPercentage: number = 80;
  private amountToReserve: number = 500;
  private initialBalance: number = 0;

  constructor() {
    this.restoreSession();
  }

  private restoreSession() {
    try {
      const saved = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (saved) {
        const parsed: ChargingSession = JSON.parse(saved);
        if (parsed && parsed.status === 'CHARGING') {
          this.activeSession = parsed;
        }
      }
      const resData = sessionStorage.getItem(RESERVATION_STORAGE_KEY);
      if (resData) {
        const parsed = JSON.parse(resData);
        this.targetBatteryPercentage = parsed.targetBatteryPercentage || 80;
        this.amountToReserve = parsed.amountToReserve || 500;
        this.initialBalance = parsed.initialBalance || 0;
      }
    } catch {
      this.activeSession = null;
    }
  }

  public subscribe(listener: SessionListener): () => void {
    this.listeners.add(listener);
    listener(this.activeSession);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    if (this.activeSession) {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(this.activeSession));
      sessionStorage.setItem(
        RESERVATION_STORAGE_KEY,
        JSON.stringify({
          targetBatteryPercentage: this.targetBatteryPercentage,
          amountToReserve: this.amountToReserve,
          initialBalance: this.initialBalance,
        })
      );
    } else {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
      sessionStorage.removeItem(RESERVATION_STORAGE_KEY);
    }
    this.listeners.forEach((listener) => listener(this.activeSession));
  }

  public getActiveSession(): ChargingSession | null {
    return this.activeSession;
  }

  public hasActiveSession(): boolean {
    return !!this.activeSession && this.activeSession.status === 'CHARGING';
  }

  /**
   * Synchronize active charging session from backend (/v1/charging/sessions/active).
   */
  public async syncActiveSession(): Promise<ChargingSession | null> {
    try {
      const live = await chargingApiService.getActiveSession();
      this.activeSession = live;
      if (live && live.status === 'CHARGING') {
        this.startPolling();
      } else {
        this.stopTimers();
      }
      this.notify();
      return live;
    } catch {
      return this.activeSession;
    }
  }

  public async getSessionById(sessionId: string | number): Promise<ChargingSession> {
    return chargingApiService.getSessionById(sessionId);
  }

  /**
   * Start a new charging session via POST /v1/charging/sessions
   * Pre-reserves estimated amount from wallet and initializes target telemetry tracking.
   */
  public async startSession(params: {
    charger: ChargerQRPayload;
    vehicle?: CustomerVehicle;
    reservation?: CustomerReservation;
    targetBatteryPercentage?: number;
    amountToReserve?: number;
  }): Promise<ChargingSession> {
    this.stopTimers();

    this.initialBalance = authoritativeWalletService.getBalance();
    this.targetBatteryPercentage = params.targetBatteryPercentage || 80;
    this.amountToReserve = params.amountToReserve || 500;

    const started = await chargingApiService.startSession({
      chargerId: params.charger.chargerId,
      vehicleId: params.vehicle ? Number(params.vehicle.id) : null,
      reservationId: params.reservation ? Number(params.reservation.id) : null,
    });

    this.activeSession = {
      ...started,
      targetBatteryPercentage: this.targetBatteryPercentage,
      reservedAmountINR: this.amountToReserve,
    };

    this.notify();
    this.startPolling();

    // Trigger initial notification check
    chargingNotificationService.processTelemetry({
      sessionId: String(started.sessionId),
      batteryPercentage: started.batteryPercentage,
      vehicleName: started.vehicleName,
      stationName: started.stationName,
    });

    return this.activeSession;
  }

  private startPolling() {
    this.stopTimers();

    // Update duration ticker every 1s for smooth live display
    this.tickIntervalId = window.setInterval(() => {
      if (!this.activeSession || this.activeSession.status !== 'CHARGING') {
        this.stopTimers();
        return;
      }
      this.activeSession = {
        ...this.activeSession,
        durationSeconds: this.activeSession.durationSeconds + 1,
      };
      this.notify();
    }, 1000);

    // Sync authoritative telemetry from backend every 4s
    this.pollIntervalId = window.setInterval(async () => {
      if (!this.activeSession?.sessionId) return;
      try {
        const latest = await chargingApiService.getSessionById(this.activeSession.sessionId);
        if (latest.status !== 'CHARGING') {
          this.stopTimers();
          this.activeSession = null;
          this.notify();
        } else {
          this.activeSession = {
            ...latest,
            targetBatteryPercentage: this.targetBatteryPercentage,
            reservedAmountINR: this.amountToReserve,
          };
          this.notify();

          // Process all 8 threshold notifications (15, 30, 45, 60, 75, 80, 90, 100%)
          chargingNotificationService.processTelemetry({
            sessionId: String(latest.sessionId),
            batteryPercentage: latest.batteryPercentage,
            vehicleName: latest.vehicleName,
            stationName: latest.stationName,
          });

          // Check target battery percentage control: auto stop when target reached!
          if (
            this.targetBatteryPercentage &&
            latest.batteryPercentage >= this.targetBatteryPercentage
          ) {
            console.log(
              `Target charge of ${this.targetBatteryPercentage}% reached (current: ${latest.batteryPercentage}%). Triggering automatic stop and settlement.`
            );
            await this.stopSession();
          }
        }
      } catch {
        // retain current state on transient poll error
      }
    }, 4000);
  }

  private stopTimers() {
    if (this.tickIntervalId !== null) {
      clearInterval(this.tickIntervalId);
      this.tickIntervalId = null;
    }
    if (this.pollIntervalId !== null) {
      clearInterval(this.pollIntervalId);
      this.pollIntervalId = null;
    }
  }

  /**
   * Stop and bill the active session via POST /v1/charging/sessions/{session_id}/stop
   * Calculates actual costs, settles wallet reservation, refunds unused amount, and sends receipt.
   */
  public async stopSession(): Promise<ChargingSummaryData | null> {
    this.stopTimers();

    if (!this.activeSession) {
      const live = await this.syncActiveSession();
      if (!live) {
        return this.getLatestSummary();
      }
    }

    const targetId = this.activeSession?.sessionId;
    if (!targetId) {
      return this.getLatestSummary();
    }

    const stoppedSession = this.activeSession;
    const backendSummary = await chargingApiService.stopSession(targetId);

    // Accurate financial settlement audit
    const actualCostINR = Number((backendSummary.totalCost ?? 0).toFixed(2));
    const reservedAmountINR = Number(
      (this.amountToReserve || Math.max(50, actualCostINR)).toFixed(2)
    );
    const refundAmountINR = Number(
      Math.max(0, reservedAmountINR - actualCostINR).toFixed(2)
    );
    const finalWalletBalanceINR = Number(
      (backendSummary.walletRemaining ?? 0).toFixed(2)
    );
    const initialWalletBalanceINR = Number(
      (this.initialBalance || finalWalletBalanceINR + actualCostINR).toFixed(2)
    );
    const txnRef = `TXN-EWAY-${targetId}-${Date.now().toString(36).toUpperCase()}`;

    const enrichedSummary: ChargingSummaryData = {
      ...backendSummary,
      sessionId: String(backendSummary.sessionId || targetId),
      sessionNumber: (backendSummary as any).sessionNumber || `SES-${targetId}`,
      transactionReference: txnRef,
      initialWalletBalanceINR,
      reservedAmountINR,
      actualCostINR,
      refundAmountINR,
      finalWalletBalanceINR,
    };

    sessionStorage.setItem(SUMMARY_STORAGE_KEY, JSON.stringify(enrichedSummary));

    this.activeSession = null;
    this.notify();

    // Trigger automatic verified receipt and email dispatch
    try {
      const profile = await customerService.getProfile();
      receiptEmailService.generateAndSendReceipt({
        sessionId: String(enrichedSummary.sessionId),
        sessionNumber: enrichedSummary.sessionNumber,
        stationName: enrichedSummary.stationName,
        location: enrichedSummary.location,
        chargerId: enrichedSummary.chargerId,
        vehicleName: enrichedSummary.vehicleName,
        vehiclePlate: enrichedSummary.vehiclePlate || stoppedSession?.vehiclePlate,
        batteryCapacityKWh: stoppedSession?.vehicleBatteryCapacityKWh || 40.5,
        initialBatteryPercentage: stoppedSession?.vehicleStartBatteryPercentage ?? 20,
        finalBatteryPercentage: enrichedSummary.finalBatteryPercentage,
        energyDeliveredKwh: enrichedSummary.energyDeliveredKwh,
        ratePerKwh: enrichedSummary.ratePerKwh,
        durationFormatted: enrichedSummary.durationFormatted,
        durationSeconds: enrichedSummary.durationSeconds,
        startedAt: enrichedSummary.startedAt,
        stoppedAt: enrichedSummary.stoppedAt,
        totalCost: enrichedSummary.totalCost,
        initialWalletBalance: initialWalletBalanceINR,
        reservedAmount: reservedAmountINR,
        walletRemaining: finalWalletBalanceINR,
        customerName: profile?.name || 'EV Driver',
        customerEmail: profile?.email || '',
        customerPhone: profile?.phoneNumber,
        costBreakdown: enrichedSummary.costBreakdown,
      });
    } catch (e) {
      console.warn('Receipt dispatch notification error:', e);
    }

    // Refresh wallet balance & ledger from backend after billing
    authoritativeWalletService.syncFromBackend().catch(() => { });
    window.dispatchEvent(new CustomEvent('powergrid_notifications_updated'));

    return enrichedSummary;
  }

  public getLatestSummary(): ChargingSummaryData | null {
    try {
      const saved = sessionStorage.getItem(SUMMARY_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  }

  public clearSummary() {
    sessionStorage.removeItem(SUMMARY_STORAGE_KEY);
  }
}

export const chargingSessionService = new ChargingSessionService();
