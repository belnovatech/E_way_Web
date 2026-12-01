import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CustomerLayout } from '../../../components/customer/CustomerLayout/CustomerLayout';
import {
  stationService,
  EVStation,
  ChargingPoint,
  CITY_COORDINATES,
} from '../../../services/stationService';
import { qrScannerService } from '../../../services/qrScannerService';
import { RealMap } from './components/RealMap/RealMap';
import { SearchBar } from './components/SearchBar/SearchBar';
import { FilterChips } from './components/FilterChips/FilterChips';
import { StationList } from './components/StationList/StationList';
import { StationDetailsDrawer } from './components/StationDetailsDrawer/StationDetailsDrawer';
import { AdvancedFiltersModal } from './components/AdvancedFiltersModal/AdvancedFiltersModal';
import { ReserveModal } from '../Dashboard/components/ReserveModal/ReserveModal';
import './FindChargers.css';

type LocationPermissionState =
  | 'prompt'
  | 'requesting'
  | 'granted'
  | 'denied'
  | 'unavailable'
  | 'timeout'
  | 'unsupported';

const LOCATION_PROMPT_DISMISSED_KEY = 'vg_location_prompt_dismissed';
const DEFAULT_MAP_CENTER = { lat: 16.5062, lng: 80.648 }; // Andhra Pradesh central hub for initial map viewport only
const MANUAL_CITIES = [
  'Vijayawada',
  'Guntur',
  'Visakhapatnam',
  'Tirupati',
  'Nellore',
  'Kurnool',
  'Rajahmundry',
  'Kakinada',
  'Hyderabad',
];

export const FindChargers: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialSearch = searchParams.get('q') || searchParams.get('search') || '';
  const initialStation = searchParams.get('station') || null;

  const [stations, setStations] = useState<EVStation[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>(initialSearch);
  const [activeLocationName, setActiveLocationName] = useState<string>(
    initialSearch || 'Charging Network'
  );
  const [selectedVehicle, setSelectedVehicle] = useState<'All' | 'Car' | 'Bike' | 'Bus'>('Car');
  const [selectedStationId, setSelectedStationId] = useState<string | null>(initialStation);

  // Map & Location State
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number }>(DEFAULT_MAP_CENTER);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [mapZoom, setMapZoom] = useState<number>(initialSearch ? 12 : 7);
  const [radiusKm, setRadiusKm] = useState<number | undefined>(undefined);
  const [locationState, setLocationState] = useState<LocationPermissionState>('prompt');
  const [locationStatusMessage, setLocationStatusMessage] = useState<string>('');
  const [showLocationPromptBanner, setShowLocationPromptBanner] = useState<boolean>(false);
  const [showManualLocationPicker, setShowManualLocationPicker] = useState<boolean>(false);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [toastMsg, setToastMsg] = useState<string>('');

  // Advanced Filters state
  const [isFilterModalOpen, setIsFilterModalOpen] = useState<boolean>(false);
  const [minPowerKw, setMinPowerKw] = useState<number>(0);
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(false);
  const [selectedConnector, setSelectedConnector] = useState<string>('All');

  // Modals state
  const [detailStation, setDetailStation] = useState<EVStation | null>(null);
  const [reserveStation, setReserveStation] = useState<EVStation | null>(null);

  const searchWrapperRef = useRef<HTMLDivElement>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? '' : prev));
    }, 4500);
  }, []);

  // Load stations around active center coordinates & search text
  const fetchStations = useCallback(
    async (
      center: { lat: number; lng: number },
      queryText: string,
      vehType: 'All' | 'Car' | 'Bike' | 'Bus',
      powerMin: number,
      onlyAvail: boolean,
      connector: string,
      radius?: number
    ) => {
      setIsLoading(true);
      try {
        let results = await stationService.getStations({
          centerLat: center.lat,
          centerLng: center.lng,
          radiusKm: radius,
          search: queryText.trim() || undefined,
          vehicleType: vehType,
          minPowerKw: powerMin > 0 ? powerMin : undefined,
        });

        if (onlyAvail) {
          results = results.filter((s) => s.availableChargers > 0 && s.status !== 'full');
        }

        if (connector !== 'All') {
          results = results.filter((s) =>
            s.connectorType.toLowerCase().includes(connector.toLowerCase())
          );
        }

        setStations(results);

        if (results.length > 0) {
          setSelectedStationId((prev) =>
            prev && results.some((s) => s.id === prev) ? prev : results[0].id
          );
        } else {
          setSelectedStationId(null);
        }
      } catch {
        showToast('Unable to load charging stations from server. Please retry.');
      } finally {
        setIsLoading(false);
      }
    },
    [showToast]
  );

  // Request GPS location explicitly (never loops repeatedly)
  const requestBrowserLocation = useCallback(
    (isUserInitiated: boolean = true) => {
      if (typeof window === 'undefined' || !navigator.geolocation) {
        setLocationState('unsupported');
        setLocationStatusMessage(
          'Your browser does not support GPS location. Please enter your city or area manually.'
        );
        setShowLocationPromptBanner(false);
        setShowManualLocationPicker(true);
        return;
      }

      if (
        !window.isSecureContext &&
        window.location.hostname !== 'localhost' &&
        window.location.hostname !== '127.0.0.1'
      ) {
        setLocationState('unsupported');
        setLocationStatusMessage(
          'Location access requires a secure HTTPS connection. Please enter your location manually.'
        );
        setShowLocationPromptBanner(false);
        setShowManualLocationPicker(true);
        return;
      }

      setLocationState('requesting');
      setLocationStatusMessage('Detecting your current location...');

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          const coords = { lat, lng };
          setUserLocation(coords);
          setMapCenter(coords);
          setMapZoom(12);
          setLocationState('granted');
          setLocationStatusMessage('');
          setShowLocationPromptBanner(false);
          setShowManualLocationPicker(false);
          setActiveLocationName('Your Current Location');
          setSearchQuery('');
          sessionStorage.setItem(LOCATION_PROMPT_DISMISSED_KEY, 'granted');
          fetchStations(
            coords,
            '',
            selectedVehicle,
            minPowerKw,
            onlyAvailable,
            selectedConnector,
            radiusKm
          );
          if (isUserInitiated) {
            showToast('📍 Location enabled. Showing nearby charging stations.');
          }
        },
        (err) => {
          setShowLocationPromptBanner(false);
          setShowManualLocationPicker(true);
          sessionStorage.setItem(LOCATION_PROMPT_DISMISSED_KEY, 'dismissed');

          if (err.code === err.PERMISSION_DENIED) {
            setLocationState('denied');
            setLocationStatusMessage(
              'Location permission was denied. You can select a city or search manually below.'
            );
          } else if (err.code === err.POSITION_UNAVAILABLE) {
            setLocationState('unavailable');
            setLocationStatusMessage(
              'Device location is currently unavailable or location services are turned off. Please enter your location manually.'
            );
          } else if (err.code === err.TIMEOUT) {
            setLocationState('timeout');
            setLocationStatusMessage(
              'Location request timed out. You can retry GPS or select your city manually.'
            );
          } else {
            setLocationState('unavailable');
            setLocationStatusMessage(
              'Unable to detect location. Please select your city or area manually.'
            );
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000,
        }
      );
    },
    [
      fetchStations,
      selectedVehicle,
      minPowerKw,
      onlyAvailable,
      selectedConnector,
      radiusKm,
      showToast,
    ]
  );

  // Initial load & permission check (only prompt once per session)
  useEffect(() => {
    const loadInitial = async () => {
      if (initialSearch) {
        const geo = await stationService.geocode(initialSearch);
        if (geo) {
          const coords = { lat: geo.lat, lng: geo.lng };
          setMapCenter(coords);
          setMapZoom(geo.zoom);
          setActiveLocationName(geo.name);
          await fetchStations(
            coords,
            '',
            selectedVehicle,
            minPowerKw,
            onlyAvailable,
            selectedConnector,
            100
          );
          return;
        }
      }
      await fetchStations(
        DEFAULT_MAP_CENTER,
        initialSearch,
        selectedVehicle,
        minPowerKw,
        onlyAvailable,
        selectedConnector
      );
    };

    loadInitial();

    const promptHandled = sessionStorage.getItem(LOCATION_PROMPT_DISMISSED_KEY);
    if (navigator.permissions && navigator.geolocation) {
      navigator.permissions
        .query({ name: 'geolocation' as PermissionName })
        .then((perm) => {
          if (perm.state === 'granted' && !initialSearch) {
            requestBrowserLocation(false);
          } else if (perm.state === 'denied') {
            setLocationState('denied');
            setLocationStatusMessage(
              'Location access is blocked in your browser. Choose a city or search manually to discover stations.'
            );
            setShowManualLocationPicker(true);
          } else if (!promptHandled) {
            setShowLocationPromptBanner(true);
          }
        })
        .catch(() => {
          if (!promptHandled) {
            setShowLocationPromptBanner(true);
          }
        });
    } else if (!promptHandled) {
      setShowLocationPromptBanner(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-fetch when filters or radius change
  useEffect(() => {
    fetchStations(
      mapCenter,
      searchQuery,
      selectedVehicle,
      minPowerKw,
      onlyAvailable,
      selectedConnector,
      radiusKm
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedVehicle, minPowerKw, onlyAvailable, selectedConnector, radiusKm]);

  const handleManualCitySelect = async (cityName: string) => {
    const cityInfo = CITY_COORDINATES[cityName];
    const coords = cityInfo
      ? { lat: cityInfo.lat, lng: cityInfo.lng }
      : (await stationService.geocode(cityName)) || DEFAULT_MAP_CENTER;
    const zoom = cityInfo?.zoom || 12;

    setMapCenter({ lat: coords.lat, lng: coords.lng });
    setMapZoom(zoom);
    setActiveLocationName(cityName);
    setSearchQuery('');
    setRadiusKm(75);
    setShowLocationPromptBanner(false);
    sessionStorage.setItem(LOCATION_PROMPT_DISMISSED_KEY, 'manual');
    setSearchParams({ q: cityName });
    await fetchStations(
      { lat: coords.lat, lng: coords.lng },
      '',
      selectedVehicle,
      minPowerKw,
      onlyAvailable,
      selectedConnector,
      75
    );
    showToast(`📍 Showing charging stations near ${cityName}.`);
  };

  // Handle Search input submit / Enter
  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (!query) {
      await fetchStations(
        mapCenter,
        '',
        selectedVehicle,
        minPowerKw,
        onlyAvailable,
        selectedConnector,
        radiusKm
      );
      return;
    }

    setIsLoading(true);
    const geo = await stationService.geocode(query);

    if (geo) {
      const coords = { lat: geo.lat, lng: geo.lng };
      setMapCenter(coords);
      setMapZoom(geo.zoom);
      setActiveLocationName(geo.name);
      setSearchParams({ q: query });
      // Search around geocoded coordinates so nearby stations appear even if query is a suburb/area
      await fetchStations(
        coords,
        '',
        selectedVehicle,
        minPowerKw,
        onlyAvailable,
        selectedConnector,
        100
      );
      showToast(`📍 Found ${geo.name}. Showing nearby charging stations.`);
    } else {
      await fetchStations(
        mapCenter,
        query,
        selectedVehicle,
        minPowerKw,
        onlyAvailable,
        selectedConnector,
        radiusKm
      );
      showToast(`Searching stations matching "${query}"...`);
    }
  };

  const handleSelectStation = (stationId: string) => {
    setSelectedStationId(stationId);
    const st = stations.find((s) => s.id === stationId);
    if (st) {
      setMapCenter({ lat: st.lat, lng: st.lng });
      setMapZoom(14);
    }
  };

  const handleLocateMe = () => {
    requestBrowserLocation(true);
  };

  const handleEnterManualLocation = () => {
    setShowLocationPromptBanner(false);
    setShowManualLocationPicker(true);
    sessionStorage.setItem(LOCATION_PROMPT_DISMISSED_KEY, 'manual');
    const input = searchWrapperRef.current?.querySelector('input');
    input?.focus();
  };

  const handleStartChargingFromDrawer = async (
    _station: EVStation,
    charger: ChargingPoint
  ) => {
    const ref = charger.code || charger.id;
    const validated = await qrScannerService.validateCharger(ref);
    if (!validated.success || !validated.data) {
      showToast(`⚠️ ${validated.error || 'Selected charger is currently unavailable.'}`);
      return;
    }
    setDetailStation(null);
    navigate('/customer/charging', {
      state: { preselectedCharger: validated.data },
    });
  };

  const handleDirections = (station: EVStation) => {
    const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${station.lat},${station.lng}`;
    window.open(mapsUrl, '_blank', 'noopener,noreferrer');
    showToast(`🗺️ Directions opened for ${station.name}.`);
  };

  const handleNotifyMe = (station: EVStation) => {
    showToast(`✓ Alert preference noted for ${station.name}. Check back or select another nearby station.`);
  };

  const handleReserveSuccess = () => {
    setReserveStation(null);
    showToast('✓ Slot reserved successfully! View your booking under Reservations.');
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setActiveLocationName(userLocation ? 'Your Current Location' : 'Charging Network');
    setSelectedVehicle('Car');
    setMinPowerKw(0);
    setOnlyAvailable(false);
    setSelectedConnector('All');
    setRadiusKm(undefined);
    const center = userLocation || DEFAULT_MAP_CENTER;
    setMapCenter(center);
    setMapZoom(userLocation ? 12 : 7);
    fetchStations(center, '', 'Car', 0, false, 'All', undefined);
    setSearchParams({});
  };

  const carRate = stations.find((s) => s.vehicleTypes.includes('Car'))?.ratePerKWh || 12;

  return (
    <CustomerLayout>
      <div className="pg-find-page">
        {/* Toast Alert */}
        {toastMsg && (
          <div className="pg-find__toast" role="status">
            <span>{toastMsg}</span>
            <button
              type="button"
              className="pg-find__toast-close"
              onClick={() => setToastMsg('')}
            >
              ✕
            </button>
          </div>
        )}

        {/* Location Access Explanation Banner */}
        {showLocationPromptBanner && (
          <div className="pg-find__location-banner" role="region" aria-label="Location Access">
            <div className="pg-find__location-banner-content">
              <div className="pg-find__location-banner-icon" aria-hidden="true">📍</div>
              <div>
                <h2 className="pg-find__location-banner-title">
                  Find Nearby EV Charging Stations
                </h2>
                <p className="pg-find__location-banner-desc">
                  Allow VoltGrid EV to access your location to find nearby charging stations and calculate accurate distances.
                </p>
              </div>
            </div>
            <div className="pg-find__location-banner-actions">
              <button
                type="button"
                className="pg-find__loc-allow-btn"
                onClick={() => requestBrowserLocation(true)}
                disabled={locationState === 'requesting'}
              >
                {locationState === 'requesting' ? 'Detecting...' : 'Allow Location'}
              </button>
              <button
                type="button"
                className="pg-find__loc-manual-btn"
                onClick={handleEnterManualLocation}
              >
                Enter Location Manually
              </button>
            </div>
          </div>
        )}

        {/* Geolocation Status / Manual Location Fallback Bar */}
        {(locationStatusMessage || showManualLocationPicker || userLocation) && (
          <div className="pg-find__location-status-bar">
            <div className="pg-find__location-status-left">
              {userLocation ? (
                <span className="pg-find__gps-pill">
                  ● Live GPS Active ({userLocation.lat.toFixed(3)}, {userLocation.lng.toFixed(3)})
                </span>
              ) : (
                <span className="pg-find__manual-pill">
                  {locationStatusMessage || `Browsing: ${activeLocationName}`}
                </span>
              )}

              {!userLocation && (
                <button
                  type="button"
                  className="pg-find__retry-gps-btn"
                  onClick={() => requestBrowserLocation(true)}
                  disabled={locationState === 'requesting'}
                >
                  {locationState === 'requesting' ? 'Locating...' : 'Use GPS Location'}
                </button>
              )}

              <button
                type="button"
                className="pg-find__toggle-manual-btn"
                onClick={() => setShowManualLocationPicker((prev) => !prev)}
              >
                {showManualLocationPicker ? 'Hide Cities' : 'Choose City Manually'}
              </button>
            </div>

            <div className="pg-find__radius-group">
              <label htmlFor="pg-radius-select" className="pg-find__radius-label">
                Radius:
              </label>
              <select
                id="pg-radius-select"
                className="pg-find__radius-select"
                value={radiusKm ?? ''}
                onChange={(e) =>
                  setRadiusKm(e.target.value ? Number(e.target.value) : undefined)
                }
              >
                <option value="">All Distances</option>
                <option value="25">Within 25 km</option>
                <option value="50">Within 50 km</option>
                <option value="150">Within 150 km</option>
              </select>
            </div>
          </div>
        )}

        {/* Quick Manual City Selector */}
        {showManualLocationPicker && (
          <div className="pg-find__manual-cities" role="region" aria-label="Manual location selection">
            <span className="pg-find__manual-cities-label">Select city:</span>
            <div className="pg-find__manual-cities-list">
              {MANUAL_CITIES.map((city) => (
                <button
                  key={city}
                  type="button"
                  className={`pg-find__city-chip ${activeLocationName.toLowerCase() === city.toLowerCase()
                      ? 'pg-find__city-chip--active'
                      : ''
                    }`}
                  onClick={() => handleManualCitySelect(city)}
                >
                  {city}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="pg-find__layout">
          {/* LEFT: REAL INTERACTIVE LEAFLET MAP */}
          <div className="pg-find__map-col">
            <RealMap
              stations={stations}
              selectedStationId={selectedStationId}
              onSelectStation={handleSelectStation}
              centerCoords={mapCenter}
              zoomLevel={mapZoom}
              cityName={activeLocationName}
              userLocation={userLocation}
              onLocateMe={handleLocateMe}
            />
          </div>

          {/* RIGHT: SEARCH, FILTERS & STATION RESULTS PANEL */}
          <div className="pg-find__panel-col">
            <div className="pg-find__panel-card" ref={searchWrapperRef}>
              {/* Top Search Field */}
              <SearchBar
                value={searchQuery}
                onChange={setSearchQuery}
                onSubmit={handleSearchSubmit}
                placeholder="Search station, city or area (e.g. Vijayawada, Guntur)..."
              />

              {/* Vehicle Filter Chips */}
              <FilterChips
                selectedVehicle={selectedVehicle}
                onSelectVehicle={setSelectedVehicle}
                carRate={carRate}
                onOpenAdvancedFilters={() => setIsFilterModalOpen(true)}
              />

              {/* Station List */}
              <StationList
                stations={stations}
                selectedStationId={selectedStationId}
                onSelectStation={handleSelectStation}
                onDetails={(st) => setDetailStation(st)}
                onReserve={(st) => setReserveStation(st)}
                onDirections={handleDirections}
                onNotifyMe={handleNotifyMe}
                onClearFilters={handleClearFilters}
                locationName={activeLocationName}
                isLoading={isLoading}
              />
            </div>
          </div>
        </div>

        {/* Station Details Drawer */}
        <StationDetailsDrawer
          station={detailStation}
          onClose={() => setDetailStation(null)}
          onReserve={(st) => {
            setDetailStation(null);
            setReserveStation(st);
          }}
          onDirections={handleDirections}
          onStartCharging={handleStartChargingFromDrawer}
        />

        {/* Advanced Filters Modal */}
        <AdvancedFiltersModal
          isOpen={isFilterModalOpen}
          onClose={() => setIsFilterModalOpen(false)}
          minPowerKw={minPowerKw}
          onMinPowerChange={setMinPowerKw}
          onlyAvailable={onlyAvailable}
          onOnlyAvailableChange={setOnlyAvailable}
          selectedConnector={selectedConnector}
          onConnectorChange={setSelectedConnector}
          onReset={() => {
            setMinPowerKw(0);
            setOnlyAvailable(false);
            setSelectedConnector('All');
          }}
        />

        {/* Reservation Modal */}
        <ReserveModal
          station={
            reserveStation
              ? {
                id: reserveStation.id,
                name: reserveStation.name,
                city: reserveStation.city,
                distanceKm: reserveStation.distanceKm,
                availablePoints: reserveStation.availableChargers,
                totalPoints: reserveStation.totalChargers,
                powerKw: reserveStation.powerKw,
                ratePerKWh: reserveStation.ratePerKWh,
              }
              : null
          }
          onClose={() => setReserveStation(null)}
          onSuccess={handleReserveSuccess}
        />
      </div>
    </CustomerLayout>
  );
};
