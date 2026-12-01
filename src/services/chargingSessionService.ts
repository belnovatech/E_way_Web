import {
  ChargingSession,
  ChargingSummaryData,
  ChargerQRPayload,
} from '../types/charging';
import { CustomerReservation, CustomerVehicle } from '../types/customer';
import { chargingApiService } from '../api/services/charging/chargingApiService';
import { getUserFriendlyErrorMessage } from '../api/client/apiErrorHandler';
import { authoritativeWalletService } from './walletService';
import { chargingNotificationService } from './chargingNotificationService';
import { receiptEmailService } from './receiptEmailService';
import { customerService } from './customerService';
import { notificationsApiService } from '../api/services/notifications/notificationsApiService';

const SESSION_STORAGE_KEY = 'vg_active_charging_session';
const SUMMARY_STORAGE_KEY = 'vg_latest_charging_summary';
const RESERVATION_STORAGE_KEY = 'vg_session_reservation_data';

type SessionListener = (session: ChargingSession | null) => void;
type ErrorListener = (error: string | null) => void;

function isSessionLive(status?: string): boolean {
  const s = (status || '').toUpperCase();
  return s === 'CHARGING' || s === 'STARTING' || s === 'ACTIVE';
}

function unwrapSession(raw: unknown): ChargingSession | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const inner = (
    obj.data && typeof obj.data === 'object'
      ? obj.data
      : obj.session && typeof obj.session === 'object'
        ? obj.session
        : obj
  ) as Record<string, unknown>;
  const sid = inner.sessionId ?? inner.id;
  if (!sid) return null;
  return {
    ...(inner as unknown as ChargingSession),
    sessionId: String(sid),
  };
}

class ChargingSessionService {
  private activeSession: ChargingSession | null = null;
  private listeners: Set<SessionListener> = new Set();
  private errorListeners: Set<ErrorListener> = new Set();
  private telemetryError: string | null = null;
  private consecutivePollErrors: number = 0;
  private pollIntervalId: number | null = null;
  private tickIntervalId: number | null = null;
  private targetBatteryPercentage: number = 80;
  private amountToReserve: number = 0;
  private initialBalance: number = 0;
  private startInFlight: boolean = false;
  private stopInFlight: boolean = false;
  private autoStopTriggeredForSession: string | null = null;

  constructor() {
    this.restoreSession();
  }

  private restoreSession() {
    try {
      const saved = sessionStorage.getItem(SESSION_STORAGE_KEY);
      if (saved) {
        const parsed: ChargingSession = JSON.parse(saved);
        if (parsed && isSessionLive(parsed.status)) {
          this.activeSession = parsed;
        }
      }
      const resData = sessionStorage.getItem(RESERVATION_STORAGE_KEY);
      if (resData) {
        const parsed = JSON.parse(resData);
        this.targetBatteryPercentage = parsed.targetBatteryPercentage || 80;
        this.amountToReserve = parsed.amountToReserve || 0;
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

  public subscribeError(listener: ErrorListener): () => void {
    this.errorListeners.add(listener);
    listener(this.telemetryError);
    return () => {
      this.errorListeners.delete(listener);
    };
  }

  private setTelemetryError(err: string | null) {
    this.telemetryError = err;
    this.errorListeners.forEach((l) => l(this.telemetryError));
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
    return !!this.activeSession && isSessionLive(this.activeSession.status);
  }

  /**
   * Synchronize active charging session from backend (/v1/charging/sessions/active).
   */
  public async syncActiveSession(): Promise<ChargingSession | null> {
    try {
      const raw = await chargingApiService.getActiveSession();
      const live = unwrapSession(raw);
      this.activeSession = live
        ? {
          ...live,
          targetBatteryPercentage:
            live.targetBatteryPercentage ?? this.targetBatteryPercentage,
          reservedAmountINR:
            live.reservedAmountINR ?? (this.amountToReserve || undefined),
        }
        : null;

      if (this.activeSession && isSessionLive(this.activeSession.status)) {
        this.startPolling();
      } else {
        this.stopTimers();
      }
      this.notify();
      return this.activeSession;
    } catch {
      return this.activeSession;
    }
  }

  public async getSessionById(sessionId: string | number): Promise<ChargingSession> {
    const raw = await chargingApiService.getSessionById(sessionId);
    const parsed = unwrapSession(raw) || raw;
    if (parsed && isSessionLive(parsed.status)) {
      this.activeSession = {
        ...parsed,
        targetBatteryPercentage:
          parsed.targetBatteryPercentage ?? this.targetBatteryPercentage,
        reservedAmountINR:
          parsed.reservedAmountINR ?? (this.amountToReserve || undefined),
      };
      this.startPolling();
      this.notify();
    }
    return parsed;
  }

  /**
   * Start a new charging session via POST /v1/charging/sessions
   */
  public async startSession(params: {
    charger: ChargerQRPayload;
    vehicle?: CustomerVehicle;
    reservation?: CustomerReservation;
    targetBatteryPercentage?: number;
    amountToReserve?: number;
  }): Promise<ChargingSession> {
    if (this.startInFlight) {
      throw new Error('A charging start request is already in progress. Please wait.');
    }

    this.startInFlight = true;
    try {
      const parsedVehicleId =
        params.vehicle && !Number.isNaN(Number(params.vehicle.id))
          ? Number(params.vehicle.id)
          : null;
      const parsedReservationId =
        params.reservation && !Number.isNaN(Number(params.reservation.id))
          ? Number(params.reservation.id)
          : null;

      if (!parsedVehicleId) {
        throw new Error('Please select a valid registered vehicle before starting charging.');
      }

      const resolvedChargerId = String(
        params.charger?.chargerId || (params.charger as unknown as Record<string, unknown>)?.code || ''
      ).trim();

      if (!resolvedChargerId) {
        throw new Error('Charging point identifier is missing. Please re-select or scan a valid charger.');
      }

      if (params.charger?.isAvailable === false) {
        throw new Error(`Charger ${resolvedChargerId} is currently unavailable.`);
      }

      this.stopTimers();

      // Fetch authoritative wallet balance before starting
      try {
        const walletSync = await authoritativeWalletService.syncFromBackend();
        this.initialBalance = walletSync.balance;
      } catch {
        this.initialBalance = authoritativeWalletService.getBalance();
      }

      this.targetBatteryPercentage = params.targetBatteryPercentage || 80;
      this.amountToReserve = params.amountToReserve || 0;
      this.autoStopTriggeredForSession = null;

      const idempotencyKey = `vg-start-${resolvedChargerId}-${parsedVehicleId}-${Math.floor(Date.now() / 5000)}`;

      const rawStarted = await chargingApiService.startSession(
        {
          chargerId: resolvedChargerId,
          vehicleId: parsedVehicleId,
          reservationId: parsedReservationId,
        },
        idempotencyKey
      );

      const started = unwrapSession(rawStarted);
      if (!started || !started.sessionId) {
        throw new Error('Backend did not return a valid charging session ID.');
      }

      if (!isSessionLive(started.status)) {
        throw new Error(
          `Charger did not confirm active charging state (status: ${started.status || 'UNKNOWN'}).`
        );
      }

      this.activeSession = {
        ...started,
        targetBatteryPercentage:
          started.targetBatteryPercentage ?? this.targetBatteryPercentage,
        reservedAmountINR:
          started.reservedAmountINR ?? (this.amountToReserve || undefined),
        initialWalletBalance:
          started.initialWalletBalance ?? this.initialBalance,
      };

      this.notify();
      this.startPolling();

      // Sync wallet balance after backend session creation
      authoritativeWalletService.syncFromBackend().catch(() => { });

      // Trigger threshold notification evaluation on real initial telemetry
      const emitted = chargingNotificationService.processTelemetry({
        sessionId: String(started.sessionId),
        batteryPercentage: started.batteryPercentage,
        vehicleName: started.vehicleName,
        stationName: started.stationName,
      });
      if (emitted.length > 0) {
        notificationsApiService.getNotifications({ limit: 20 }).catch(() => { });
      }

      return this.activeSession;
    } finally {
      this.startInFlight = false;
    }
  }

  private startPolling() {
    this.stopTimers();

    // Update elapsed clock display smoothly using authoritative startedAt timestamp
    this.tickIntervalId = window.setInterval(() => {
      if (!this.activeSession || !isSessionLive(this.activeSession.status)) {
        this.stopTimers();
        return;
      }
      if (this.activeSession.startedAt) {
        const startedMs = new Date(this.activeSession.startedAt).getTime();
        if (!Number.isNaN(startedMs)) {
          const elapsed = Math.max(0, Math.floor((Date.now() - startedMs) / 1000));
          this.activeSession = {
            ...this.activeSession,
            durationSeconds: Math.max(this.activeSession.durationSeconds || 0, elapsed),
          };
          this.notify();
        }
      }
    }, 1000);

    // Poll authoritative telemetry from backend every 3.5s
    this.pollIntervalId = window.setInterval(async () => {
      if (!this.activeSession?.sessionId) return;
      try {
        const rawLatest = await chargingApiService.getSessionById(
          this.activeSession.sessionId
        );
        const latest = unwrapSession(rawLatest);
        if (!latest) return;

        this.consecutivePollErrors = 0;
        if (this.telemetryError) {
          this.setTelemetryError(null);
        }

        if (!isSessionLive(latest.status)) {
          this.stopTimers();
          this.activeSession = null;
          this.notify();
          return;
        }

        this.activeSession = {
          ...latest,
          targetBatteryPercentage:
            latest.targetBatteryPercentage ?? this.targetBatteryPercentage,
          reservedAmountINR:
            latest.reservedAmountINR ?? (this.amountToReserve || undefined),
        };
        this.notify();

        // Process all 8 threshold notifications (15, 30, 45, 60, 75, 80, 90, 100%)
        const emitted = chargingNotificationService.processTelemetry({
          sessionId: String(latest.sessionId),
          batteryPercentage: latest.batteryPercentage,
          vehicleName: latest.vehicleName,
          stationName: latest.stationName,
        });
        if (emitted.length > 0) {
          notificationsApiService.getNotifications({ limit: 20 }).catch(() => { });
        }

        // Auto-stop only once when real backend telemetry reaches target SoC
        if (
          this.targetBatteryPercentage &&
          latest.batteryPercentage >= this.targetBatteryPercentage &&
          this.autoStopTriggeredForSession !== String(latest.sessionId)
        ) {
          this.autoStopTriggeredForSession = String(latest.sessionId);
          await this.stopSession();
        }
      } catch (err: unknown) {
        this.consecutivePollErrors += 1;
        if (this.consecutivePollErrors >= 2) {
          this.setTelemetryError(
            getUserFriendlyErrorMessage(
              err,
              'Live telemetry sync paused. Check your network connection.'
            )
          );
        }
      }
    }, 3500);
  }

  public async refreshTelemetry(): Promise<void> {
    if (!this.activeSession?.sessionId) {
      await this.syncActiveSession();
      return;
    }
    this.setTelemetryError(null);
    this.consecutivePollErrors = 0;
    await this.getSessionById(this.activeSession.sessionId);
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
   */
  public async stopSession(): Promise<ChargingSummaryData | null> {
    if (this.stopInFlight) {
      throw new Error('Stop request is already in progress. Please wait.');
    }

    this.stopInFlight = true;
    this.stopTimers();

    try {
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
      const idempotencyKey = `vg-stop-${targetId}`;
      const rawSummary = await chargingApiService.stopSession(targetId, idempotencyKey);
      const backendSummary: ChargingSummaryData =
        ((rawSummary as unknown as Record<string, unknown>)?.data as ChargingSummaryData) ||
        rawSummary;

      // Refresh wallet balance & ledger from backend after billing
      let authoritativeBalance = Number(backendSummary.walletRemaining ?? 0);
      try {
        const synced = await authoritativeWalletService.syncFromBackend();
        authoritativeBalance = synced.balance;
      } catch {
        // fallback to backend stop response walletRemaining
      }

      const actualCostINR = Number((backendSummary.totalCost ?? 0).toFixed(2));
      const reservedAmountINR = Number(
        (
          backendSummary.reservedAmountINR ??
          stoppedSession?.reservedAmountINR ??
          this.amountToReserve ??
          actualCostINR
        ).toFixed(2)
      );
      const refundAmountINR = Number(
        (
          backendSummary.refundAmountINR ??
          Math.max(0, reservedAmountINR - actualCostINR)
        ).toFixed(2)
      );
      const finalWalletBalanceINR = Number(authoritativeBalance.toFixed(2));
      const initialWalletBalanceINR = Number(
        (
          backendSummary.initialWalletBalanceINR ??
          (this.initialBalance > 0
            ? this.initialBalance
            : finalWalletBalanceINR + actualCostINR)
        ).toFixed(2)
      );

      const txnRef =
        backendSummary.transactionReference ||
        `TXN-EWAY-${targetId}`;

      const enrichedSummary: ChargingSummaryData = {
        ...backendSummary,
        sessionId: String(backendSummary.sessionId || targetId),
        sessionNumber: backendSummary.sessionNumber || `SES-${targetId}`,
        transactionReference: txnRef,
        initialWalletBalanceINR,
        reservedAmountINR,
        actualCostINR,
        refundAmountINR,
        finalWalletBalanceINR,
        walletRemaining: finalWalletBalanceINR,
      };

      sessionStorage.setItem(SUMMARY_STORAGE_KEY, JSON.stringify(enrichedSummary));

      this.activeSession = null;
      this.notify();

      // Issue official receipt record (honest about backend email status)
      try {
        const profile = await customerService.getProfile();
        receiptEmailService.generateAndSendReceipt({
          sessionId: String(enrichedSummary.sessionId),
          sessionNumber: enrichedSummary.sessionNumber,
          transactionReference: enrichedSummary.transactionReference,
          stationName: enrichedSummary.stationName,
          location: enrichedSummary.location,
          chargerId: enrichedSummary.chargerId,
          vehicleName: enrichedSummary.vehicleName,
          vehiclePlate: enrichedSummary.vehiclePlate || stoppedSession?.vehiclePlate,
          batteryCapacityKWh: stoppedSession?.vehicleBatteryCapacityKWh || 0,
          initialBatteryPercentage: stoppedSession?.vehicleStartBatteryPercentage ?? 0,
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
          customerName: profile?.name || 'Customer',
          customerEmail: profile?.email || '',
          customerPhone: profile?.phoneNumber,
          costBreakdown: enrichedSummary.costBreakdown,
        });
      } catch (e) {
        console.warn('Receipt generation error:', e);
      }

      window.dispatchEvent(new CustomEvent('powergrid_notifications_updated'));

      return enrichedSummary;
    } finally {
      this.stopInFlight = false;
    }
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
