import React, { useState, useEffect } from 'react';
import { ChargerQRPayload } from '../../../../../types/charging';
import { CustomerReservation, CustomerVehicle } from '../../../../../types/customer';
import { authoritativeWalletService } from '../../../../../services/walletService';
import './ChargerFoundModal.css';

interface ChargerFoundModalProps {
  charger: ChargerQRPayload | null;
  reservation?: CustomerReservation | null;
  vehicles: CustomerVehicle[];
  selectedVehicleId: string;
  onSelectVehicle: (id: string) => void;
  onConfirmStart: (config: { targetBatteryPercentage: number; amountToReserve: number }) => void;
  onRescan: () => void;
  onClose: () => void;
}

export const ChargerFoundModal: React.FC<ChargerFoundModalProps> = ({
  charger,
  vehicles,
  selectedVehicleId,
  onSelectVehicle,
  onConfirmStart,
  onRescan,
  onClose,
}) => {
  const [walletBalance, setWalletBalance] = useState<number>(() => authoritativeWalletService.getBalance());
  const [targetPercentage, setTargetPercentage] = useState<number>(80);

  useEffect(() => {
    authoritativeWalletService.syncFromBackend().then((res) => {
      setWalletBalance(res.balance);
    }).catch(() => {
      setWalletBalance(authoritativeWalletService.getBalance());
    });
  }, []);

  if (!charger) return null;

  const currentVehicle =
    vehicles.find((v) => v.id === selectedVehicleId) ||
    vehicles.find((v) => v.isDefault) ||
    vehicles[0] || {
      id: 'veh_def',
      name: 'Electric Vehicle',
      model: 'EV Model',
      type: 'Car',
      licensePlate: 'AP-39-AB-1234',
      batteryCapacityKWh: 40.5,
      connector: 'CCS2',
      batteryPercentage: 25,
    };

  const currentBattery = currentVehicle.batteryPercentage ?? 25;
  const batteryCap = currentVehicle.batteryCapacityKWh ?? 40.5;
  const powerKw = charger.powerKw || 120;
  const ratePerKwh = charger.ratePerKwh || 12;

  // Real vehicle estimation calculations
  const neededPercent = Math.max(0, targetPercentage - currentBattery);
  const requiredEnergyKwh = Number(((neededPercent / 100) * batteryCap).toFixed(2));
  
  // Power delivery efficiency factor ~90%
  const estimatedHours = requiredEnergyKwh > 0 ? requiredEnergyKwh / (powerKw * 0.9) : 0;
  const estimatedMinutes = Math.max(1, Math.round(estimatedHours * 60));
  
  // Estimated cost + 18% GST / network fee for authoritative reservation
  const baseEnergyCost = requiredEnergyKwh * ratePerKwh;
  const estimatedTotalCost = Math.round(baseEnergyCost * 1.18);
  const amountToReserve = Math.max(50, estimatedTotalCost); // minimum 50 INR reservation
  const isBalanceSufficient = walletBalance >= amountToReserve;

  const formatINR = (val: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

  const handleStart = () => {
    if (!isBalanceSufficient) return;
    onConfirmStart({
      targetBatteryPercentage: targetPercentage,
      amountToReserve: amountToReserve,
    });
  };

  return (
    <div
      className="voltgrid-charger-found-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="voltgrid-charger-found-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="voltgrid-charger-found-header">
          <div className="voltgrid-charger-found-badge">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
          </div>
          <h2 className="voltgrid-charger-found-title">Confirm Charging Session</h2>
          <p className="voltgrid-charger-found-subtitle">
            Configure target charge & review wallet reservation
          </p>
        </div>

        {/* Body */}
        <div className="voltgrid-charger-found-body">
          {/* Charger Summary Card */}
          <div className="voltgrid-charger-card-summary">
            <div className="voltgrid-charger-card-summary__top">
              <div>
                <h3 className="voltgrid-charger-card-summary__station">
                  {charger.stationName}
                </h3>
                <p className="voltgrid-charger-card-summary__loc">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  {charger.location}
                </p>
              </div>
              <span className="voltgrid-charger-card-summary__id-badge">
                {charger.chargerId}
              </span>
            </div>

            <div className="voltgrid-charger-card-summary__specs">
              <div className="voltgrid-charger-spec-item">
                <span className="voltgrid-charger-spec-item__label">Output Power</span>
                <span className="voltgrid-charger-spec-item__val">⚡ {charger.powerKw} kW</span>
              </div>
              <div className="voltgrid-charger-spec-item">
                <span className="voltgrid-charger-spec-item__label">Connector</span>
                <span className="voltgrid-charger-spec-item__val">{charger.connectorType}</span>
              </div>
              <div className="voltgrid-charger-spec-item">
                <span className="voltgrid-charger-spec-item__label">Tariff</span>
                <span className="voltgrid-charger-spec-item__val">₹{charger.ratePerKwh}/kWh</span>
              </div>
            </div>
          </div>

          {/* Connected Vehicle Preview */}
          <div className="voltgrid-charger-vehicle-preview">
            <div className="voltgrid-charger-vehicle-preview__left">
              <div className="voltgrid-charger-vehicle-preview__icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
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
                  {currentVehicle.licensePlate} · {batteryCap} kWh battery · Current: {currentBattery}%
                </p>
              </div>
            </div>

            {vehicles.length > 1 && (
              <select
                className="voltgrid-vehicle-dropdown-select"
                value={selectedVehicleId}
                onChange={(e) => onSelectVehicle(e.target.value)}
              >
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>{v.name || v.model}</option>
                ))}
              </select>
            )}
          </div>

          {/* Target Battery Percentage Selector */}
          <div className="voltgrid-target-control-box">
            <div className="voltgrid-target-control-header">
              <label className="voltgrid-target-control-label">Target Battery Level</label>
              <span className="voltgrid-target-control-val">{targetPercentage}%</span>
            </div>
            
            <div className="voltgrid-target-pills">
              {[50, 75, 80, 90, 100].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  className={`voltgrid-target-pill ${targetPercentage === pct ? 'voltgrid-target-pill--active' : ''}`}
                  onClick={() => setTargetPercentage(pct)}
                  disabled={pct <= currentBattery}
                >
                  {pct}%
                </button>
              ))}
            </div>

            <input
              type="range"
              min={Math.min(90, currentBattery + 5)}
              max={100}
              step={5}
              value={targetPercentage}
              onChange={(e) => setTargetPercentage(Number(e.target.value))}
              className="voltgrid-target-slider"
            />
          </div>

          {/* Real Estimation & Wallet Reservation Summary */}
          <div className="voltgrid-reservation-calc-box">
            <div className="voltgrid-calc-row">
              <span className="voltgrid-calc-label">Required Energy</span>
              <strong className="voltgrid-calc-val" style={{ color: '#06b6d4' }}>{requiredEnergyKwh} kWh</strong>
            </div>
            <div className="voltgrid-calc-row">
              <span className="voltgrid-calc-label">Estimated Duration</span>
              <strong className="voltgrid-calc-val">~{estimatedMinutes} mins</strong>
            </div>
            <div className="voltgrid-calc-row">
              <span className="voltgrid-calc-label">Estimated Charging Cost</span>
              <strong className="voltgrid-calc-val">{formatINR(estimatedTotalCost)}</strong>
            </div>
            
            <div className="voltgrid-calc-divider" />

            <div className="voltgrid-calc-row">
              <span className="voltgrid-calc-label">Available Wallet Balance</span>
              <strong className="voltgrid-calc-val" style={{ color: isBalanceSufficient ? '#10b981' : '#ef4444' }}>
                {formatINR(walletBalance)}
              </strong>
            </div>
            <div className="voltgrid-calc-row voltgrid-calc-row--reserved">
              <span className="voltgrid-calc-label">Amount to Reserve</span>
              <strong className="voltgrid-calc-val voltgrid-calc-val--reserve">{formatINR(amountToReserve)}</strong>
            </div>
            <div className="voltgrid-calc-row">
              <span className="voltgrid-calc-label">Est. Remaining Balance</span>
              <span className="voltgrid-calc-val" style={{ color: '#94a3b8' }}>
                {formatINR(Math.max(0, walletBalance - amountToReserve))}
              </span>
            </div>
          </div>

          {/* Insufficient Balance Notice */}
          {!isBalanceSufficient && (
            <div className="voltgrid-insufficient-notice">
              <span>⚠️ Insufficient wallet balance to reserve {formatINR(amountToReserve)}. Please top up your wallet or lower the target battery level.</span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="voltgrid-charger-found-actions">
          <button
            type="button"
            className="voltgrid-start-charging-btn"
            onClick={handleStart}
            disabled={!isBalanceSufficient}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
            <span>Confirm & Reserve {formatINR(amountToReserve)}</span>
          </button>

          <button
            type="button"
            className="voltgrid-rescan-btn"
            onClick={onRescan}
          >
            Scan Another Charger
          </button>
        </div>
      </div>
    </div>
  );
};
