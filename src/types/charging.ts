export type ChargingSessionStatus =
  | 'IDLE'
  | 'STARTING'
  | 'CHARGING'
  | 'STOPPING'
  | 'COMPLETED'
  | 'CANCELLED';

export interface ChargerQRPayload {
  chargerId: string;
  stationId: string;
  stationName: string;
  location: string;
  connectorType: string;
  powerKw: number;
  ratePerKwh: number;
  isAvailable?: boolean;
  statusText?: string;
}

export interface ChargingSession {
  sessionId: string;
  sessionNumber?: string;
  reservationId?: string;
  chargerId: string;
  stationId: string;
  stationName: string;
  location: string;
  vehicleName: string;
  vehiclePlate?: string;
  vehicleBatteryCapacityKWh: number;
  vehicleStartBatteryPercentage: number;
  targetBatteryPercentage?: number;
  connectorType: string;
  powerKw: number;
  ratePerKwh: number;
  energyDeliveredKwh: number;
  durationSeconds: number;
  currentCost: number;
  walletRemaining: number;
  initialWalletBalance: number;
  reservedAmountINR?: number;
  batteryPercentage: number;
  status: ChargingSessionStatus;
  startedAt: string;
  stoppedAt?: string;
  costBreakdown?: {
    energyCost: number;
    serviceFee: number;
    idleFee: number;
    gstAmount: number;
    total: number;
  };
}

export interface ChargingSummaryData {
  sessionId: string;
  sessionNumber?: string;
  transactionReference?: string;
  chargerId: string;
  stationName: string;
  location: string;
  vehicleName: string;
  vehiclePlate?: string;
  energyDeliveredKwh: number;
  durationSeconds: number;
  durationFormatted: string;
  totalCost: number;
  ratePerKwh: number;
  
  // Financial Audit Breakdown
  initialWalletBalanceINR: number;
  reservedAmountINR: number;
  actualCostINR: number;
  refundAmountINR: number;
  finalWalletBalanceINR: number;
  walletRemaining: number;
  
  startedAt: string;
  stoppedAt: string;
  finalBatteryPercentage: number;
  costBreakdown?: {
    energyCost: number;
    serviceFee: number;
    idleFee: number;
    gstAmount: number;
    total: number;
  };
}
