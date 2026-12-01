import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { CustomerLayout } from '../../../components/customer/CustomerLayout/CustomerLayout';
import { chargingSessionService } from '../../../services/chargingSessionService';
import { customerService } from '../../../services/customerService';
import { getUserFriendlyErrorMessage } from '../../../api/client/apiErrorHandler';
import {
  ChargingSession,
  ChargingSummaryData,
  ChargerQRPayload,
} from '../../../types/charging';
import { CustomerReservation, CustomerVehicle } from '../../../types/customer';
import { ChargingProgressRing } from './components/ChargingProgressRing/ChargingProgressRing';
import { ChargingMetrics } from './components/ChargingMetrics/ChargingMetrics';
import { ChargingVehicleCard } from './components/ChargingVehicleCard/ChargingVehicleCard';
import { ChargingStationCard } from './components/ChargingStationCard/ChargingStationCard';
import { StopChargingDialog } from './components/StopChargingDialog/StopChargingDialog';
import { ChargingSummaryModal } from './components/ChargingSummaryModal/ChargingSummaryModal';
import { QRScannerModal } from './components/QRScannerModal/QRScannerModal';
import { ChargerFoundModal } from './components/ChargerFoundModal/ChargerFoundModal';
import './LiveCharging.css';

export const LiveCharging: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { sessionId: routeSessionId } = useParams<{ sessionId?: string }>();

  const [session, setSession] = useState<ChargingSession | null>(null);
  const [summary, setSummary] = useState<ChargingSummaryData | null>(null);
  const [isStopDialogOpen, setIsStopDialogOpen] = useState<boolean>(false);
  const [isScannerOpen, setIsScannerOpen] = useState<boolean>(false);
  const [detectedCharger, setDetectedCharger] = useState<ChargerQRPayload | null>(null);
  const [vehicles, setVehicles] = useState<CustomerVehicle[]>([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('');
  const [isStarting, setIsStarting] = useState<boolean>(false);
  const [startError, setStartError] = useState<string | null>(null);
  const [isStopping, setIsStopping] = useState<boolean>(false);
  const [stopError, setStopError] = useState<string | null>(null);
  const [telemetryError, setTelemetryError] = useState<string | null>(null);
  const [sessionLoadError, setSessionLoadError] = useState<string | null>(null);

  // Check navigation state for incoming start request (from FindChargers, Reservations or Dashboard)
  const navState = (location.state as {
    reservation?: CustomerReservation;
    openScanner?: boolean;
    preselectedCharger?: ChargerQRPayload;
  }) || {};
  const incomingReservation = navState.reservation;

  useEffect(() => {
    let active = true;

    // Load vehicles
    customerService
      .getVehicles()
      .then((vehs) => {
        if (!active) return;
        setVehicles(vehs);
        if (vehs.length > 0) {
          setSelectedVehicleId((prev) => prev || vehs.find((v) => v.isDefault)?.id || vehs[0].id);
        }
      })
      .catch(() => { });

    // Sync authoritative active session from backend once
    setSessionLoadError(null);
    chargingSessionService.syncActiveSession().then((live) => {
      if (!active) return;
      if (routeSessionId && (!live || String(live.sessionId) !== String(routeSessionId))) {
        chargingSessionService.getSessionById(routeSessionId).catch((err: unknown) => {
          if (!active) return;
          setSessionLoadError(
            getUserFriendlyErrorMessage(
              err,
              `Unable to load charging session #${routeSessionId}.`
            )
          );
        });
      }
    });

    // Subscribe to charging session updates & telemetry sync alerts
    const unsubscribe = chargingSessionService.subscribe((current) => {
      if (active) {
        setSession(current);
      }
    });
    const unsubscribeError = chargingSessionService.subscribeError((errMsg) => {
      if (active) {
        setTelemetryError(errMsg);
      }
    });

    // Check if a completed summary is waiting to be shown
    const lastSummary = chargingSessionService.getLatestSummary();
    if (!chargingSessionService.hasActiveSession() && lastSummary) {
      setSummary(lastSummary);
    }

    // Open scanner or preselected charger confirmation if requested
    if (navState.preselectedCharger) {
      setStartError(null);
      setDetectedCharger(navState.preselectedCharger);
    } else if (navState.openScanner) {
      setIsScannerOpen(true);
    }

    return () => {
      active = false;
      unsubscribe();
      unsubscribeError();
    };
  }, [location.state, routeSessionId]);

  const handleChargerDetected = (charger: ChargerQRPayload) => {
    setIsScannerOpen(false);
    setStartError(null);
    setDetectedCharger(charger);
  };

  const handleConfirmStartCharging = async (config: {
    targetBatteryPercentage: number;
    amountToReserve: number;
  }) => {
    if (!detectedCharger || isStarting) return;

    const chosenVehicle = vehicles.find((v) => v.id === selectedVehicleId) || vehicles[0];
    if (!chosenVehicle) {
      setStartError('Please add and select a vehicle in My Vehicles before starting charging.');
      return;
    }

    setIsStarting(true);
    setStartError(null);
    try {
      const newSession = await chargingSessionService.startSession({
        charger: detectedCharger,
        vehicle: chosenVehicle,
        reservation: incomingReservation,
        targetBatteryPercentage: config.targetBatteryPercentage,
        amountToReserve: config.amountToReserve,
      });

      setDetectedCharger(null);
      setSession(newSession);
      setSummary(null);
      navigate(`/customer/charging/${newSession.sessionId}`, { replace: true });
    } catch (err: unknown) {
      setStartError(
        getUserFriendlyErrorMessage(
          err,
          'Unable to start charging session. Please check charger status and wallet balance.'
        )
      );
    } finally {
      setIsStarting(false);
    }
  };

  const handleConfirmStopSession = async () => {
    if (isStopping) return;
    setIsStopping(true);
    setStopError(null);
    try {
      const finalSummary = await chargingSessionService.stopSession();
      setIsStopDialogOpen(false);
      if (finalSummary) {
        setSummary(finalSummary);
      }
    } catch (err: unknown) {
      setStopError(
        getUserFriendlyErrorMessage(
          err,
          'Failed to stop charging session cleanly. Please retry.'
        )
      );
    } finally {
      setIsStopping(false);
    }
  };

  const handleDoneSummary = () => {
    chargingSessionService.clearSummary();
    setSummary(null);
    navigate('/customer/reservations');
  };

  const handleViewHistory = () => {
    chargingSessionService.clearSummary();
    setSummary(null);
    navigate('/customer/history');
  };

  return (
    <CustomerLayout dark={true}>
      <div className="voltgrid-charging-page">
        {session && (
          <div className="voltgrid-charging-container">
            {/* Header: Live Charging Session & Charger Title */}
            <header className="voltgrid-charging-header">
              <div className="voltgrid-charging-header__left">
                <span className="voltgrid-charging-header__sub">
                  Live Charging Session · ID #{session.sessionId}
                </span>
                <h1 className="voltgrid-charging-header__title">
                  {session.chargerId} · {session.stationName}
                </h1>
              </div>

              <div className="voltgrid-charging-status-badge">
                <span className="voltgrid-charging-status-badge__dot" />
                <span>{(session.status || 'CHARGING').toUpperCase()}</span>
              </div>
            </header>

            {/* Authoritative Session Metadata & Target Telemetry Strip */}
            <section className="voltgrid-session-meta-grid" aria-label="Session telemetry details">
              <div className="voltgrid-session-meta-card">
                <span className="voltgrid-session-meta-card__label">Vehicle</span>
                <strong className="voltgrid-session-meta-card__val">
                  {session.vehicleName}
                  {session.vehiclePlate ? ` (${session.vehiclePlate})` : ''}
                </strong>
              </div>
              <div className="voltgrid-session-meta-card">
                <span className="voltgrid-session-meta-card__label">Battery Target</span>
                <strong className="voltgrid-session-meta-card__val voltgrid-session-meta-card__val--lime">
                  {Math.round(session.batteryPercentage)}% → {session.targetBatteryPercentage || 80}%
                </strong>
              </div>
              <div className="voltgrid-session-meta-card">
                <span className="voltgrid-session-meta-card__label">Start Time</span>
                <strong className="voltgrid-session-meta-card__val">
                  {session.startedAt
                    ? new Date(session.startedAt).toLocaleTimeString('en-IN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                    : 'Active'}
                </strong>
              </div>
              <div className="voltgrid-session-meta-card">
                <span className="voltgrid-session-meta-card__label">Est. Remaining</span>
                <strong className="voltgrid-session-meta-card__val">
                  {(() => {
                    const target = session.targetBatteryPercentage || 80;
                    const remPct = Math.max(0, target - session.batteryPercentage);
                    if (remPct <= 0) return 'Target Reached';
                    if (!session.vehicleBatteryCapacityKWh || !session.powerKw) {
                      return 'Awaiting telemetry';
                    }
                    const cap = session.vehicleBatteryCapacityKWh;
                    const kw = session.powerKw;
                    const mins = Math.max(1, Math.round((((remPct / 100) * cap) / (kw * 0.9)) * 60));
                    return `~${mins} min`;
                  })()}
                </strong>
              </div>
            </section>

            {/* Main Center Area */}
            <main className="voltgrid-charging-main">
              {/* Circular Progress Ring */}
              <ChargingProgressRing
                energyDeliveredKwh={session.energyDeliveredKwh}
                powerKw={session.powerKw}
                batteryPercentage={session.batteryPercentage}
              />

              {/* Dynamic Info Cards Stack */}
              <div className="voltgrid-charging-stack">
                {/* 3 Metric Cards + Wallet */}
                <ChargingMetrics
                  durationSeconds={session.durationSeconds}
                  currentCost={session.currentCost}
                  ratePerKwh={session.ratePerKwh}
                  walletRemaining={session.walletRemaining}
                />

                {/* Connected Vehicle Card */}
                <ChargingVehicleCard
                  vehicleName={session.vehicleName}
                  vehicleBatteryCapacityKWh={session.vehicleBatteryCapacityKWh}
                  connectorType={session.connectorType}
                  batteryPercentage={session.batteryPercentage}
                />

                {/* Station Location Card */}
                <ChargingStationCard
                  stationName={session.stationName}
                  chargerId={session.chargerId}
                  location={session.location}
                />

                {/* Pulsing Energy Transfer Bars */}
                <div className="voltgrid-charging-power-bars" aria-hidden="true">
                  <div className="voltgrid-charging-power-bar" />
                  <div className="voltgrid-charging-power-bar" />
                  <div className="voltgrid-charging-power-bar" />
                  <div className="voltgrid-charging-power-bar" />
                  <div className="voltgrid-charging-power-bar" />
                </div>

                {/* Live Telemetry Warning + Retry */}
                {telemetryError && (
                  <div
                    role="alert"
                    style={{
                      background: 'rgba(245, 158, 11, 0.14)',
                      border: '1px solid rgba(245, 158, 11, 0.35)',
                      color: '#fde68a',
                      borderRadius: '12px',
                      padding: '0.7rem 0.9rem',
                      fontSize: '0.8rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.75rem',
                    }}
                  >
                    <span>{telemetryError}</span>
                    <button
                      type="button"
                      onClick={() => chargingSessionService.refreshTelemetry().catch(() => {})}
                      style={{
                        background: '#f59e0b',
                        color: '#0f172a',
                        border: 'none',
                        borderRadius: '6px',
                        padding: '0.3rem 0.65rem',
                        fontWeight: 700,
                        fontSize: '0.75rem',
                        cursor: 'pointer',
                      }}
                    >
                      Retry Sync
                    </button>
                  </div>
                )}

                {/* Stop Charging Button */}
                <div className="voltgrid-stop-charging-action-wrap">
                  <button
                    type="button"
                    className="voltgrid-stop-charging-trigger-btn"
                    onClick={() => setIsStopDialogOpen(true)}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <rect x="4" y="4" width="16" height="16" rx="2" />
                    </svg>
                    <span>Stop Charging</span>
                  </button>
                </div>
              </div>
            </main>
          </div>
        )}

        {/* Empty / Idle State when no session is active */}
        {!session && (
          <div className="voltgrid-charging-empty">
            <div className="voltgrid-charging-empty__icon">
              <svg
                width="36"
                height="36"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
              </svg>
            </div>
            <h2 className="voltgrid-charging-empty__title">
              {sessionLoadError ? 'Session Unavailable' : 'Ready to Charge'}
            </h2>
            <p className="voltgrid-charging-empty__text">
              {sessionLoadError
                ? sessionLoadError
                : 'Scan the QR code on any PowerGrid station or select an upcoming reservation to initiate high-speed charging.'}
            </p>
            {sessionLoadError && routeSessionId ? (
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                <button
                  type="button"
                  className="voltgrid-charging-scan-btn"
                  onClick={() => {
                    setSessionLoadError(null);
                    chargingSessionService.getSessionById(routeSessionId).catch((err: unknown) => {
                      setSessionLoadError(
                        err instanceof Error
                          ? err.message
                          : `Unable to load charging session #${routeSessionId}.`
                      );
                    });
                  }}
                >
                  <span>Retry Session Load</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/customer/find-chargers')}
                  style={{
                    background: 'rgba(255, 255, 255, 0.08)',
                    color: '#e2e8f0',
                    border: '1px solid rgba(148, 163, 184, 0.3)',
                    borderRadius: '12px',
                    padding: '0.85rem 1.4rem',
                    fontSize: '0.9rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Find Stations
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="voltgrid-charging-scan-btn"
                onClick={() => setIsScannerOpen(true)}
              >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
              </svg>
              <span>Scan QR Code to Charge</span>
            </button>
            )}
          </div>
        )}

        {/* Modals & Dialogs */}
        <QRScannerModal
          isOpen={isScannerOpen}
          reservation={incomingReservation}
          onClose={() => setIsScannerOpen(false)}
          onChargerDetected={handleChargerDetected}
        />

        <ChargerFoundModal
          charger={detectedCharger}
          reservation={incomingReservation}
          vehicles={vehicles}
          selectedVehicleId={selectedVehicleId}
          onSelectVehicle={setSelectedVehicleId}
          onConfirmStart={handleConfirmStartCharging}
          onRescan={() => {
            setStartError(null);
            setDetectedCharger(null);
            setIsScannerOpen(true);
          }}
          onClose={() => {
            setStartError(null);
            setDetectedCharger(null);
          }}
          isStarting={isStarting}
          errorMessage={startError}
        />

        <StopChargingDialog
          isOpen={isStopDialogOpen}
          session={session}
          onContinue={() => {
            setStopError(null);
            setIsStopDialogOpen(false);
          }}
          onConfirmStop={handleConfirmStopSession}
          isStopping={isStopping}
          errorMessage={stopError}
        />

        <ChargingSummaryModal
          summary={summary}
          onDone={handleDoneSummary}
          onViewHistory={handleViewHistory}
        />
      </div>
    </CustomerLayout>
  );
};
export default LiveCharging;
