import { stationsApiService } from '../api/services/stations/stationsApiService';

export interface StationLocation {
  lat: number;
  lng: number;
}

export interface ChargingPoint {
  id: string;
  code?: string;
  name: string;
  powerKw: number;
  connector: 'CCS2' | 'Type 2' | 'GB/T' | 'CHAdeMO';
  currentType?: 'AC' | 'DC';
  status: 'available' | 'charging' | 'reserved' | 'offline';
  currentRateINR: number;
}

export interface EVStation {
  id: string;
  code?: string;
  name: string;
  address: string;
  city: string;
  zone: string;
  zoneId?: string;
  zoneCode?: string;
  lat: number;
  lng: number;
  distanceKm: number;
  travelTimeMin: number;
  powerKw: number;
  connectorType: string;
  vehicleTypes: ('Car' | 'Bike' | 'Bus')[];
  ratePerKWh: number;
  availableChargers: number;
  totalChargers: number;
  status: 'available' | 'partial' | 'full';
  waitTimeMin?: number;
  chargers: ChargingPoint[];
  amenities: string[];
  operatingHours: string;
}

export const CITY_COORDINATES: Record<string, StationLocation & { zoom: number; region: string }> = {
  Hyderabad: { lat: 17.3850, lng: 78.4867, zoom: 12, region: 'Telangana' },
  'Banjara Hills': { lat: 17.4156, lng: 78.4357, zoom: 14, region: 'Hyderabad' },
  'Hitech City': { lat: 17.4504, lng: 78.3808, zoom: 14, region: 'Hyderabad' },
  Gachibowli: { lat: 17.4401, lng: 78.3489, zoom: 14, region: 'Hyderabad' },
  Madhapur: { lat: 17.4334, lng: 78.3866, zoom: 14, region: 'Hyderabad' },
  'Jubilee Hills': { lat: 17.4319, lng: 78.4073, zoom: 14, region: 'Hyderabad' },
  Secunderabad: { lat: 17.4399, lng: 78.4983, zoom: 13, region: 'Hyderabad' },
  Shamshabad: { lat: 17.2403, lng: 78.4294, zoom: 13, region: 'Hyderabad' },
  Vijayawada: { lat: 16.5062, lng: 80.6480, zoom: 13, region: 'Andhra Pradesh' },
  'MG Road': { lat: 16.5085, lng: 80.6420, zoom: 14, region: 'Vijayawada' },
  'Benz Circle': { lat: 16.5020, lng: 80.6550, zoom: 14, region: 'Vijayawada' },
  Amaravati: { lat: 16.5131, lng: 80.5158, zoom: 13, region: 'Andhra Pradesh' },
  Guntur: { lat: 16.3067, lng: 80.4365, zoom: 13, region: 'Andhra Pradesh' },
  Visakhapatnam: { lat: 17.6868, lng: 83.2185, zoom: 12, region: 'Andhra Pradesh' },
  Tirupati: { lat: 13.6288, lng: 79.4192, zoom: 13, region: 'Andhra Pradesh' },
  Kurnool: { lat: 15.8281, lng: 78.0373, zoom: 12, region: 'Andhra Pradesh' },
  Nellore: { lat: 14.4426, lng: 79.9865, zoom: 12, region: 'Andhra Pradesh' },
  Rajahmundry: { lat: 17.0005, lng: 81.8040, zoom: 12, region: 'Andhra Pradesh' },
  Kakinada: { lat: 16.9891, lng: 82.2475, zoom: 12, region: 'Andhra Pradesh' },
};

export function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

class StationService {
  private lastStations: EVStation[] = [];

  async getStations(filters?: {
    search?: string;
    city?: string;
    centerLat?: number;
    centerLng?: number;
    radiusKm?: number;
    vehicleType?: 'Car' | 'Bike' | 'Bus' | 'All';
    minPowerKw?: number;
  }): Promise<EVStation[]> {
    const stations = await stationsApiService.getStations({
      search: filters?.search,
      city: filters?.city,
      centerLat: filters?.centerLat,
      centerLng: filters?.centerLng,
      radiusKm: filters?.radiusKm,
      vehicleType: filters?.vehicleType,
      minPowerKw: filters?.minPowerKw,
    });

    const normalized = stations.map((st) => ({
      ...st,
      distanceKm:
        st.distanceKm ??
        (filters?.centerLat !== undefined && filters?.centerLng !== undefined
          ? getDistanceKm(filters.centerLat, filters.centerLng, st.lat, st.lng)
          : 0),
      travelTimeMin:
        st.travelTimeMin ??
        (filters?.centerLat !== undefined && filters?.centerLng !== undefined
          ? Math.max(2, Math.round(getDistanceKm(filters.centerLat, filters.centerLng, st.lat, st.lng) * 2.5))
          : 5),
      chargers: Array.isArray(st.chargers) ? st.chargers : [],
      amenities: Array.isArray(st.amenities) ? st.amenities : [],
      vehicleTypes: (Array.isArray(st.vehicleTypes) && st.vehicleTypes.length > 0
        ? st.vehicleTypes.map((v: string) => {
            const lower = v.toLowerCase();
            if (lower === 'bike') return 'Bike';
            if (lower === 'bus') return 'Bus';
            return 'Car';
          })
        : ['Car']) as ('Car' | 'Bike' | 'Bus')[],
    }));

    this.lastStations = normalized;
    return normalized;
  }

  async getStationById(
    id: string,
    coords?: { lat?: number; lng?: number; vehicleType?: string }
  ): Promise<EVStation | null> {
    return stationsApiService.getStationById(id, coords);
  }

  async getChargersByStationId(
    stationId: string,
    vehicleType?: string
  ): Promise<ChargingPoint[]> {
    return stationsApiService.getStationChargers(stationId, vehicleType);
  }

  async geocode(query: string): Promise<{ name: string; lat: number; lng: number; zoom: number } | null> {
    const clean = query.trim().toLowerCase();
    if (!clean) return null;

    for (const [cityName, info] of Object.entries(CITY_COORDINATES)) {
      if (clean.includes(cityName.toLowerCase()) || cityName.toLowerCase().includes(clean)) {
        return { name: cityName, lat: info.lat, lng: info.lng, zoom: info.zoom };
      }
    }

    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query + ', India')}&limit=1`,
        { headers: { 'Accept-Language': 'en' } }
      );
      if (res.ok) {
        const data = await res.json();
        if (data && data.length > 0) {
          return {
            name: data[0].display_name.split(',')[0],
            lat: parseFloat(data[0].lat),
            lng: parseFloat(data[0].lon),
            zoom: 13,
          };
        }
      }
    } catch {
      // ignore nominatim failure
    }

    const matchedStation = this.lastStations.find(
      (s) =>
        s.name.toLowerCase().includes(clean) ||
        s.address.toLowerCase().includes(clean) ||
        s.zone.toLowerCase().includes(clean)
    );
    if (matchedStation) {
      return {
        name: matchedStation.city,
        lat: matchedStation.lat,
        lng: matchedStation.lng,
        zoom: 14,
      };
    }

    return null;
  }
}

export const stationService = new StationService();
