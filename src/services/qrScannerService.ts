import { ChargerQRPayload } from '../types/charging';
import { stationsApiService } from '../api/services/stations/stationsApiService';
import { ApiError } from '../api/client/apiErrorHandler';

export const KNOWN_CHARGERS_CATALOG: Record<string, ChargerQRPayload> = {
  'AP-Z01-CP01': {
    chargerId: 'AP-Z01-CP01',
    stationId: '1',
    stationName: 'Vijayawada Central Hub',
    location: 'MG Road, Vijayawada',
    connectorType: 'CCS2',
    powerKw: 120,
    ratePerKwh: 12,
    isAvailable: true,
  },
  'AP-Z01-CP02': {
    chargerId: 'AP-Z01-CP02',
    stationId: '1',
    stationName: 'Vijayawada Central Hub',
    location: 'MG Road, Vijayawada',
    connectorType: 'CCS2',
    powerKw: 120,
    ratePerKwh: 12,
    isAvailable: true,
  },
  'AP-Z03-CP01': {
    chargerId: 'AP-Z03-CP01',
    stationId: '3',
    stationName: 'Tirupati East Hub',
    location: 'Tiruchanur Road, Tirupati',
    connectorType: 'CCS2',
    powerKw: 120,
    ratePerKwh: 14,
    isAvailable: true,
  },
  'AP-Z04-CP01': {
    chargerId: 'AP-Z04-CP01',
    stationId: '4',
    stationName: 'Guntur Smart City Station',
    location: 'Brodipet, Guntur',
    connectorType: 'CCS2',
    powerKw: 120,
    ratePerKwh: 12,
    isAvailable: true,
  },
};

class QRScannerService {
  extractChargerRef(rawCode: string): string | null {
    if (!rawCode || typeof rawCode !== 'string') return null;
    const trimmed = rawCode.trim();
    if (!trimmed) return null;

    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      try {
        const parsed = JSON.parse(trimmed);
        const ref = parsed.pointCode || parsed.chargerId || parsed.id || parsed.charger_id;
        if (ref) return String(ref).trim().toUpperCase();
      } catch {
        // fall through
      }
    }

    if (trimmed.includes('http://') || trimmed.includes('https://') || trimmed.includes('?')) {
      try {
        const url = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
        const id =
          url.searchParams.get('charger') ||
          url.searchParams.get('id') ||
          url.pathname.split('/').pop();
        if (id) return id.trim().toUpperCase();
      } catch {
        // fall through
      }
    }

    return trimmed.toUpperCase();
  }

  async validateCharger(
    chargerPayloadOrId: string | ChargerQRPayload,
    vehicleType: string = 'car'
  ): Promise<{
    success: boolean;
    data?: ChargerQRPayload;
    error?: string;
  }> {
    const ref =
      typeof chargerPayloadOrId === 'string'
        ? this.extractChargerRef(chargerPayloadOrId)
        : chargerPayloadOrId.chargerId;

    if (!ref) {
      return {
        success: false,
        error: 'Invalid QR Code. Please scan or enter a valid E-Way charger code.',
      };
    }

    try {
      const data = await stationsApiService.validateCharger(ref, vehicleType);
      if (data.isAvailable === false) {
        return {
          success: false,
          error:
            data.statusText ||
            `Charger ${data.chargerId} is currently unavailable or under maintenance.`,
        };
      }
      return { success: true, data };
    } catch (err: unknown) {
      const msg =
        err instanceof ApiError
          ? err.userMessage
          : 'Unable to validate charger against server.';
      return { success: false, error: msg };
    }
  }

  getDefaultCharger(): ChargerQRPayload {
    return { ...KNOWN_CHARGERS_CATALOG['AP-Z01-CP01'] };
  }
}

export const qrScannerService = new QRScannerService();
