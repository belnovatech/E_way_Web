import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChargerQRPayload } from '../../../../../types/charging';
import { CustomerReservation, CustomerVehicle } from '../../../../../types/customer';
import { authoritativeWalletService } from '../../../../../services/walletService';
import { getUserFriendlyErrorMessage } from '../../../../../api/client/apiErrorHandler';
import './ChargerFoundModal.css';

interface ChargerFoundModalProps {
  charger: ChargerQRPayload | null;
  reservation?: CustomerReservation | null;
  vehicles: CustomerVehicle[];
  selectedVehicleId: string;
  onSelectVehicle: (id: string) => void;
  onConfirmStart: (config: {
    targetBatteryPercentage: number;
    amountToReserve: number;
  }) => Promise<void> | void;
  onRescan: () => void;
  onClose: () => void;
  isStarting?: boolean;
  errorMessage?: string | null;
}

export const ChargerFoundModal: React.FC<ChargerFoundModalProps> = ({
  charger,
  vehicles,
  selectedVehicleId,
  onSelectVehicle,
  onConfirmStart,
  onRescan,
  onClose,
  isStarting = false,
  errorMessage = null,
}) => {
  const navigate = useNavigate();
  const [walletBalance, setWalletBalance] = useState<number>(() =>
    authoritativeWalletService.getBalance()
  );
  const [isWalletLoading, setIsWalletLoading] = useState<boolean>(true);
  const [walletError, setWalletError] = useState<string | null>(null);
  const [targetPercentage, setTargetPercentage] = useState<number>(80);
  const [localSubmitting, setLocalSubmitting] = useState<boolean>(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [userEnteredSoc, setUserEnteredSoc] = useState<number | null>(null);

  const loadWalletBalance = useCallback(() => {
    setIsWalletLoading(true);
    setWalletError(null);
    authoritativeWalletService
      .syncFromBackend()
      .then((res) => {
        setWalletBalance(res.balance);
      })
      .catch((err: unknown) => {
        setWalletError(
          getUserFriendlyErrorMessage(err, 'Unable to verify live wallet balance.')
        );
      })
      .finally(() => {
        setIsWalletLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!charger) return;
    setLocalError(null);
    setLocalSubmitting(false);
    setUserEnteredSoc(null);
    loadWalletBalance();
  }, [charger, loadWalletBalance]);

  if (!charger) return null;

  const currentVehicle =
    vehicles.find((v) => v.id === selectedVehicleId) ||
    vehicles.find((v) => v.isDefault) ||
    vehicles[0] ||
    null;

  const hasRegisteredVehicle = !!currentVehicle;
  const profileBatterySoc =
    typeof currentVehicle?.batteryPercentage === 'number'
      ? currentVehicle.batteryPercentage
      : null;

  const currentBattery =
    userEnteredSoc !== null
      ? userEnteredSoc
      : profileBatterySoc !== null
        ? profileBatterySoc
        : 20;
  const hasReportedSoc = profileBatterySoc !== null && userEnteredSoc === null;

  const batteryCap =
    typeof currentVehicle?.batteryCapacityKWh === 'number' &&
      currentVehicle.batteryCapacityKWh > 0
      ? currentVehicle.batteryCapacityKWh
      : null;

  const powerKw =
    typeof charger.powerKw === 'number' && charger.powerKw > 0 ? charger.powerKw : null;
  const ratePerKwh =
    typeof charger.ratePerKwh === 'number' && charger.ratePerKwh > 0
      ? charger.ratePerKwh
      : null;

  const safeTarget = Math.max(Math.min(100, currentBattery + 5), targetPercentage);
  const neededPercent = Math.max(0, safeTarget - currentBattery);

  const requiredEnergyKwh =
    batteryCap !== null ? Number(((neededPercent / 100) * batteryCap).toFixed(2)) : null;

  const estimatedMinutes =
    requiredEnergyKwh !== null && powerKw !== null && requiredEnergyKwh > 0
      ? Math.max(1, Math.round((requiredEnergyKwh / (powerKw * 0.9)) * 60))
      : null;

  const estimatedTotalCost =
    requiredEnergyKwh !== null && ratePerKwh !== null
      ? Math.round(requiredEnergyKwh * ratePerKwh * 1.18)
      : null;

  const amountToReserve = estimatedTotalCost !== null ? Math.max(50, estimatedTotalCost) : 0;
  const isBalanceSufficient =
    !walletError &&
    (estimatedTotalCost === null ? walletBalance > 0 : walletBalance >= amountToReserve);

  const isBusy = isStarting || localSubmitting;
  const activeError = errorMessage || localError || walletError;
  const hasChargerId = Boolean(charger.chargerId);
  const isChargerAvailable = charger.isAvailable !== false;

  const formatINR = (val: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val);

  const handleStart = async () => {
    if (isBusy) return;
    if (!hasChargerId || !isChargerAvailable) {
      setLocalError('This charging point is unavailable or incomplete. Please scan another charger.');
      return;
    }
    if (!hasRegisteredVehicle) {
      setLocalError('Please register and select a vehicle before starting a charging session.');
      return;
    }
    if (walletError) {
      setLocalError('Please retry syncing your wallet balance before reserving.');
      return;
    }
    if (!isBalanceSufficient) {
      setLocalError(
        `Insufficient wallet balance (${formatINR(walletBalance)}) to cover ${formatINR(amountToReserve)}. Please top up your wallet.`
      );
      return;
    }

    setLocalError(null);
    setLocalSubmitting(true);
    try {
      await onConfirmStart({
        targetBatteryPercentage: safeTarget,
        amountToReserve,
      });
    } catch (err: unknown) {
      setLocalError(
        getUserFriendlyErrorMessage(
          err,
          'Unable to start charging session. Please try again.'
        )
      );
    } finally {
      setLocalSubmitting(false);
    }
  };

  return (
    <div
      className="voltgrid-charger-found-backdrop"
      onClick={() => {
        if (!isBusy) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="vg-confirm-charge-title"
    >
      <div
        className="voltgrid-charger-found-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="voltgrid-charger-found-header">
          <button
            type="button"
            className="voltgrid-charger-found-close"
            onClick={() => !isBusy && onClose()}
            disabled={isBusy}
            aria-label="Close confirmation"
          >
            ✕
          </button>
          <div className="voltgrid-charger-found-badge">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
          </div>
          <h2 id="vg-confirm-charge-title" className="voltgrid-charger-found-title">
            Confirm Charging Session
          </h2>
          <p className="voltgrid-charger-found-subtitle">
            Review verified charger specs, vehicle, target SoC & wallet balance
          </p>
        </div>

        {/* Body */}
        <div className="voltgrid-charger-found-body">
          {/* Station & Charger Details Card */}
          <div className="voltgrid-charger-card-summary">
            <div className="voltgrid-charger-card-summary__top">
              <div>
                <h3 className="voltgrid-charger-card-summary__station">
                  {charger.stationName || 'Selected Charging Station'}
                </h3>
                <p className="voltgrid-charger-card-summary__loc">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <span>{charger.location || 'Location verified by station'}</span>
                </p>
              </div>
              <span className="voltgrid-charger-card-summary__id-badge">
                {charger.chargerId || 'ID Missing'}
              </span>
            </div>

            <div className="voltgrid-charger-card-summary__specs">
              <div className="voltgrid-charger-spec-item">
                <span className="voltgrid-charger-spec-item__label">Power Rating</span>
                <span className="voltgrid-charger-spec-item__val">
                  {powerKw !== null ? `${powerKw} kW` : '—'}
                </span>
              </div>
              <div className="voltgrid-charger-spec-item">
                <span className="voltgrid-charger-spec-item__label">Connector</span>
                <span className="voltgrid-charger-spec-item__val">
                  {charger.connectorType || '—'}
                </span>
              </div>
              <div className="voltgrid-charger-spec-item">
                <span className="voltgrid-charger-spec-item__label">Backend Tariff</span>
                <span className="voltgrid-charger-spec-item__val">
                  {ratePerKwh !== null ? `₹${ratePerKwh}/kWh` : 'Pending tariff'}
                </span>
              </div>
            </div>
          </div>

          {/* Registered Vehicle Card */}
          {hasRegisteredVehicle && currentVehicle ? (
            <div className="voltgrid-charger-vehicle-preview">
              <div className="voltgrid-charger-vehicle-preview__left">
                <div className="voltgrid-charger-vehicle-preview__icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
                    <circle cx="7" cy="17" r="2" />
                    <path d="M9 17h6" />
                    <circle cx="17" cy="17" r="2" />
                  </svg>
                </div>
                <div>
                  <h4 className="voltgrid-charger-vehicle-preview__name">
                    {currentVehicle.name || currentVehicle.model}
                  </h4>
                  <p className="voltgrid-charger-vehicle-preview__plate">
                    {currentVehicle.licensePlate} ·{' '}
                    {batteryCap !== null ? `${batteryCap} kWh` : 'Capacity not set'} ·{' '}
                    {hasReportedSoc
                      ? `Reported SoC: ${currentBattery}%`
                      : `Entered SoC: ${currentBattery}%`}
                  </p>
                </div>
              </div>

              <select
                aria-label="Select vehicle"
                className="voltgrid-vehicle-dropdown-select"
                value={currentVehicle.id}
                onChange={(e) => {
                  onSelectVehicle(e.target.value);
                  setUserEnteredSoc(null);
                }}
                disabled={isBusy}
              >
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name || v.model}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="voltgrid-insufficient-notice">
              <span>
                No registered vehicle found in your account. Please add a vehicle in My Vehicles first.
              </span>
              <button
                type="button"
                className="voltgrid-add-veh-inline-btn"
                onClick={() => navigate('/customer/vehicles')}
              >
                + Add Vehicle
              </button>
            </div>
          )}

          {/* Target Battery & Progress Bar */}
          <div className="voltgrid-target-control-box">
            <div className="voltgrid-target-control-header">
              <label className="voltgrid-target-control-label">
                Target Battery Level
              </label>
              <span className="voltgrid-target-control-val">
                {currentBattery}% → {safeTarget}%
              </span>
            </div>

            <div className="voltgrid-soc-progress-track" aria-hidden="true">
              <div
                className="voltgrid-soc-progress-current"
                style={{ width: `${Math.min(100, currentBattery)}%` }}
              />
              <div
                className="voltgrid-soc-progress-target"
                style={{ width: `${Math.min(100, safeTarget)}%` }}
              />
            </div>

            <div className="voltgrid-target-pills">
              {[50, 75, 80, 90, 100].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  className={`voltgrid-target-pill ${safeTarget === pct ? 'voltgrid-target-pill--active' : ''}`}
                  onClick={() => setTargetPercentage(pct)}
                  disabled={pct <= currentBattery || isBusy}
                >
                  {pct}%
                </button>
              ))}
            </div>

            <input
              type="range"
              aria-label="Target battery percentage"
              min={Math.min(95, currentBattery + 5)}
              max={100}
              step={1}
              value={safeTarget}
              onChange={(e) => setTargetPercentage(Number(e.target.value))}
              className="voltgrid-target-slider"
              disabled={isBusy}
            />

            {hasRegisteredVehicle && (
              <div className="voltgrid-current-soc-adjust">
                <span>
                  {hasReportedSoc ? 'Override Current SoC (Est.):' : 'Starting SoC (User Input):'}{' '}
                  <strong>{currentBattery}%</strong>
                </span>
                <input
                  type="range"
                  aria-label="Adjust current battery percentage"
                  min={5}
                  max={95}
                  step={1}
                  value={currentBattery}
                  onChange={(e) => setUserEnteredSoc(Number(e.target.value))}
                  disabled={isBusy}
                />
              </div>
            )}
          </div>

          {/* Estimation & Authoritative Wallet Summary */}
          <div className="voltgrid-reservation-calc-box">
            <div className="voltgrid-calc-row">
              <span className="voltgrid-calc-label">Required Energy (Est.)</span>
              <strong className="voltgrid-calc-val">
                {requiredEnergyKwh !== null ? `${requiredEnergyKwh} kWh` : 'Vehicle kWh needed'}
              </strong>
            </div>
            <div className="voltgrid-calc-row">
              <span className="voltgrid-calc-label">Estimated Duration (Est.)</span>
              <strong className="voltgrid-calc-val">
                {estimatedMinutes !== null ? `~${estimatedMinutes} mins` : '—'}
              </strong>
            </div>
            <div className="voltgrid-calc-row">
              <span className="voltgrid-calc-label">Estimated Cost (Est., incl. 18% GST)</span>
              <strong className="voltgrid-calc-val">
                {estimatedTotalCost !== null ? formatINR(estimatedTotalCost) : '—'}
              </strong>
            </div>

            <div className="voltgrid-calc-divider" />

            <div className="voltgrid-calc-row">
              <span className="voltgrid-calc-label">Available Wallet Balance (Confirmed)</span>
              <strong
                className="voltgrid-calc-val"
                style={{ color: isBalanceSufficient ? '#15803d' : '#dc2626' }}
              >
                {isWalletLoading ? 'Syncing...' : formatINR(walletBalance)}
              </strong>
            </div>
            {estimatedTotalCost !== null && (
              <>
                <div className="voltgrid-calc-row">
                  <span className="voltgrid-calc-label">Estimated Reservation Needed</span>
                  <strong className="voltgrid-calc-val voltgrid-calc-val--reserve">
                    {formatINR(amountToReserve)}
                  </strong>
                </div>
                <div className="voltgrid-calc-row">
                  <span className="voltgrid-calc-label">Est. Balance After Charge</span>
                  <span className="voltgrid-calc-val voltgrid-calc-val--muted">
                    {formatINR(Math.max(0, walletBalance - amountToReserve))}
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Insufficient Balance Notice */}
          {!isWalletLoading && !walletError && !isBalanceSufficient && (
            <div className="voltgrid-insufficient-notice" role="alert">
              <span>
                Insufficient wallet balance ({formatINR(walletBalance)}) to cover the estimated{' '}
                {formatINR(amountToReserve)} session. Top up your wallet or reduce your target SoC.
              </span>
              <button
                type="button"
                className="voltgrid-add-veh-inline-btn"
                onClick={() => navigate('/customer/wallet')}
              >
                Top Up Wallet
              </button>
            </div>
          )}

          {/* Error Banner (Backend / Wallet / Validation) */}
          {activeError && (
            <div className="voltgrid-insufficient-notice" role="alert">
              <span>{activeError}</span>
              {walletError && (
                <button
                  type="button"
                  className="voltgrid-add-veh-inline-btn"
                  onClick={loadWalletBalance}
                  disabled={isWalletLoading}
                >
                  Retry Balance Sync
                </button>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="voltgrid-charger-found-actions">
          <button
            type="button"
            className="voltgrid-start-charging-btn"
            onClick={handleStart}
            disabled={
              !hasChargerId ||
              !isChargerAvailable ||
              !hasRegisteredVehicle ||
              !isBalanceSufficient ||
              isBusy ||
              isWalletLoading
            }
          >
            {isBusy ? (
              <span className="voltgrid-btn-spinner" aria-hidden="true" />
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
              </svg>
            )}
            <span>
              {isBusy
                ? 'Starting Charging Session...'
                : estimatedTotalCost !== null
                  ? `Confirm & Reserve ${formatINR(amountToReserve)}`
                  : 'Confirm & Start Charging'}
            </span>
          </button>

          <button
            type="button"
            className="voltgrid-rescan-btn"
            onClick={onRescan}
            disabled={isBusy}
          >
            Choose Another Charger
          </button>
        </div>
      </div>
    </div>
  );
};
