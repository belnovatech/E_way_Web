/**
 * VoltGrid EV Charging Receipt Ledger Service
 * Generates fiscal session receipts from authoritative session/settlement data
 * and tracks email dispatch state honestly against backend capabilities.
 */

export interface ChargingReceipt {
  receiptId: string;
  transactionReference: string;
  sessionId: string;
  sessionNumber?: string;
  timestamp: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  stationName: string;
  location: string;
  chargerId: string;
  vehicleName: string;
  vehiclePlate: string;
  batteryCapacityKWh: number;
  initialBatteryPercentage: number;
  finalBatteryPercentage: number;
  energyDeliveredKwh: number;
  ratePerKwh: number;
  durationFormatted: string;
  durationSeconds: number;
  startedAt: string;
  stoppedAt: string;

  // Financial Audit Breakdown
  initialWalletBalanceINR: number;
  reservedAmountINR: number;
  actualCostINR: number;
  refundAmountINR: number;
  finalWalletBalanceINR: number;
  paymentStatus: 'PAID' | 'SETTLED' | 'REFUNDED';

  // Cost Components
  costBreakdown?: {
    energyCost: number;
    serviceFee: number;
    idleFee: number;
    gstAmount: number;
    total: number;
  };

  deliveryStatus: 'SENT' | 'PENDING_BACKEND_SMTP' | 'NO_EMAIL';
  subject: string;
}

const STORAGE_KEY_RECEIPTS = 'vg_charging_receipts_ledger_v1';

class ReceiptEmailService {
  private receiptsLedger: ChargingReceipt[] = [];

  constructor() {
    this.restoreCache();
  }

  private restoreCache() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_RECEIPTS);
      if (stored) {
        this.receiptsLedger = JSON.parse(stored);
      }
    } catch {
      this.receiptsLedger = [];
    }
  }

  private persistCache() {
    try {
      localStorage.setItem(STORAGE_KEY_RECEIPTS, JSON.stringify(this.receiptsLedger));
    } catch {
      // ignore
    }
  }

  /**
   * Process and issue official fiscal receipt for a completed charging session.
   * Note: Does not claim email was sent unless backend email service confirms delivery.
   */
  public generateAndSendReceipt(data: {
    sessionId: string;
    sessionNumber?: string;
    transactionReference?: string;
    stationName: string;
    location: string;
    chargerId: string;
    vehicleName: string;
    vehiclePlate?: string;
    batteryCapacityKWh?: number;
    initialBatteryPercentage?: number;
    finalBatteryPercentage?: number;
    energyDeliveredKwh: number;
    ratePerKwh: number;
    durationFormatted: string;
    durationSeconds: number;
    startedAt: string;
    stoppedAt: string;
    totalCost: number;
    initialWalletBalance: number;
    reservedAmount: number;
    walletRemaining: number;
    customerName: string;
    customerEmail?: string;
    customerPhone?: string;
    costBreakdown?: ChargingReceipt['costBreakdown'];
    backendEmailConfirmed?: boolean;
  }): ChargingReceipt {
    const existing = this.receiptsLedger.find((r) => r.sessionId === data.sessionId);
    if (existing) {
      return existing;
    }

    const actualCost = Number(data.totalCost.toFixed(2));
    const reservedAmount = Number(data.reservedAmount.toFixed(2));
    const refundAmount = Number(Math.max(0, reservedAmount - actualCost).toFixed(2));
    const finalBalance = Number(data.walletRemaining.toFixed(2));
    const txnRef = data.transactionReference || `TXN-EWAY-${data.sessionId}`;

    const deliveryStatus: ChargingReceipt['deliveryStatus'] = !data.customerEmail
      ? 'NO_EMAIL'
      : data.backendEmailConfirmed
        ? 'SENT'
        : 'PENDING_BACKEND_SMTP';

    const receipt: ChargingReceipt = {
      receiptId: `REC-${data.sessionId}`,
      transactionReference: txnRef,
      sessionId: data.sessionId,
      sessionNumber: data.sessionNumber || `SES-${data.sessionId}`,
      timestamp: new Date().toISOString(),
      customerName: data.customerName || 'Customer',
      customerEmail: data.customerEmail || '',
      customerPhone: data.customerPhone,
      stationName: data.stationName,
      location: data.location,
      chargerId: data.chargerId,
      vehicleName: data.vehicleName,
      vehiclePlate: data.vehiclePlate || 'N/A',
      batteryCapacityKWh: data.batteryCapacityKWh || 0,
      initialBatteryPercentage: data.initialBatteryPercentage ?? 0,
      finalBatteryPercentage: data.finalBatteryPercentage ?? 0,
      energyDeliveredKwh: data.energyDeliveredKwh,
      ratePerKwh: data.ratePerKwh,
      durationFormatted: data.durationFormatted,
      durationSeconds: data.durationSeconds,
      startedAt: data.startedAt,
      stoppedAt: data.stoppedAt,
      initialWalletBalanceINR: Number(data.initialWalletBalance.toFixed(2)),
      reservedAmountINR: reservedAmount,
      actualCostINR: actualCost,
      refundAmountINR: refundAmount,
      finalWalletBalanceINR: finalBalance,
      paymentStatus: 'SETTLED',
      costBreakdown: data.costBreakdown,
      deliveryStatus,
      subject: 'VoltGrid EV — Your Charging Session Receipt',
    };

    this.receiptsLedger.unshift(receipt);
    this.persistCache();

    window.dispatchEvent(
      new CustomEvent('voltgrid_receipt_issued', {
        detail: { receipt },
      })
    );

    return receipt;
  }

  public getReceiptBySessionId(sessionId: string): ChargingReceipt | undefined {
    return this.receiptsLedger.find((r) => r.sessionId === sessionId);
  }

  public getAllReceipts(): ChargingReceipt[] {
    return [...this.receiptsLedger];
  }
}

export const receiptEmailService = new ReceiptEmailService();
