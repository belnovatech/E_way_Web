import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import './AdminSettings.css';

export const AdminSettings: React.FC = () => {
  const [networkName, setNetworkName] = useState('PowerGrid Andhra Pradesh EV Network');
  const [autoShedding, setAutoShedding] = useState(true);
  const [sessionTimeoutMins, setSessionTimeoutMins] = useState(15);
  const [isSaved, setIsSaved] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // OCPP Gateway Simulator State
  const [ocppChargerId, setOcppChargerId] = useState('CH-001');
  const [ocppStatus, setOcppStatus] = useState('Available');
  const [meterKwh, setMeterKwh] = useState(24.5);
  const [ocppLog, setOcppLog] = useState<{ timestamp: string; action: string; result: string }[]>([]);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setIsLoading(true);
    try {
      const data = await adminService.getSettings();
      if (data) {
        if (data.networkTitle) setNetworkName(data.networkTitle);
        if (data.reservationGraceMinutes) setSessionTimeoutMins(data.reservationGraceMinutes);
        if (data.smartGridLoadBalancing !== undefined) setAutoShedding(data.smartGridLoadBalancing);
      }
    } catch (e) {
      console.warn('Could not load live settings, using defaults', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminService.updateSettings({
        networkTitle: networkName,
        reservationGraceMinutes: sessionTimeoutMins,
        smartGridLoadBalancing: autoShedding,
      });
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2500);
    } catch (err) {
      console.error('Failed to save settings', err);
    }
  };

  const handleSendHeartbeat = async () => {
    try {
      const res = await adminService.triggerOcppHeartbeat(ocppChargerId);
      setOcppLog((prev) => [
        {
          timestamp: new Date().toLocaleTimeString(),
          action: `POST /v1/ocpp/heartbeat (${ocppChargerId})`,
          result: `Status: 200 OK - currentTime: ${res?.currentTime || 'Captured'}`,
        },
        ...prev.slice(0, 9),
      ]);
    } catch (e: any) {
      setOcppLog((prev) => [
        {
          timestamp: new Date().toLocaleTimeString(),
          action: `POST /v1/ocpp/heartbeat (${ocppChargerId})`,
          result: `Error: ${e.message}`,
        },
        ...prev.slice(0, 9),
      ]);
    }
  };

  const handleSendStatusNotification = async () => {
    try {
      await adminService.triggerOcppStatusNotification(ocppChargerId, ocppStatus);
      setOcppLog((prev) => [
        {
          timestamp: new Date().toLocaleTimeString(),
          action: `POST /v1/ocpp/status-notification (${ocppChargerId} -> ${ocppStatus})`,
          result: `Status: 200 OK - Broadcasted`,
        },
        ...prev.slice(0, 9),
      ]);
    } catch (e: any) {
      setOcppLog((prev) => [
        {
          timestamp: new Date().toLocaleTimeString(),
          action: `POST /v1/ocpp/status-notification (${ocppChargerId})`,
          result: `Error: ${e.message}`,
        },
        ...prev.slice(0, 9),
      ]);
    }
  };

  const handleSendMeterValues = async () => {
    try {
      await adminService.triggerOcppMeterValues(ocppChargerId, meterKwh);
      setOcppLog((prev) => [
        {
          timestamp: new Date().toLocaleTimeString(),
          action: `POST /v1/ocpp/meter-values (${ocppChargerId} -> ${meterKwh} kWh)`,
          result: `Status: 200 OK - Telemetry logged`,
        },
        ...prev.slice(0, 9),
      ]);
    } catch (e: any) {
      setOcppLog((prev) => [
        {
          timestamp: new Date().toLocaleTimeString(),
          action: `POST /v1/ocpp/meter-values (${ocppChargerId})`,
          result: `Error: ${e.message}`,
        },
        ...prev.slice(0, 9),
      ]);
    }
  };

  return (
    <div className="pg-admin-set">
      <div className="pg-admin-set__header">
        <div>
          <h1 className="pg-admin-set__title">Global Network Settings & OCPP Gateway</h1>
          <p className="pg-admin-set__subtitle">
            Configure system parameters, live backend settings, and simulate live OCPP 1.6J/2.0.1 charger telemetry
          </p>
        </div>
      </div>

      <div className="pg-admin-set__card">
        <h2 style={{ fontSize: '1.15rem', color: '#f8fafc', marginBottom: '1.25rem' }}>Global Infrastructure Parameters</h2>
        <form onSubmit={handleSave} className="pg-admin-set__form">
          <div className="pg-admin-set__field">
            <label className="pg-admin-set__label">Network Title</label>
            <input
              type="text"
              className="pg-admin-set__input"
              value={networkName}
              onChange={(e) => setNetworkName(e.target.value)}
              disabled={isLoading}
            />
            <span className="pg-admin-set__hint">
              Displayed on public charging locator apps and government DISCOM dashboards.
            </span>
          </div>

          <div className="pg-admin-set__field">
            <label className="pg-admin-set__label">OCPP Reservation Grace Period (Minutes)</label>
            <input
              type="number"
              className="pg-admin-set__input"
              value={sessionTimeoutMins}
              onChange={(e) => setSessionTimeoutMins(Number(e.target.value))}
              min={5}
              max={60}
              disabled={isLoading}
            />
            <span className="pg-admin-set__hint">
              Slots are auto-released if driver does not plug in within this window.
            </span>
          </div>

          <div className="pg-admin-set__toggle-field">
            <div className="pg-admin-set__toggle-info">
              <span className="pg-admin-set__toggle-title">Smart Grid Load Balancing & Peak Shedding</span>
              <span className="pg-admin-set__hint">
                Automatically throttle charger kW when zone substation exceeds 85% rated capacity.
              </span>
            </div>
            <label className="pg-admin-set__switch">
              <input
                type="checkbox"
                checked={autoShedding}
                onChange={(e) => setAutoShedding(e.target.checked)}
                disabled={isLoading}
              />
              <span className="pg-admin-set__slider" />
            </label>
          </div>

          <div className="pg-admin-set__actions">
            {isSaved && (
              <span className="pg-admin-set__saved-msg">✓ Settings saved to live backend</span>
            )}
            <button type="submit" className="pg-admin-set__btn" disabled={isLoading}>
              {isLoading ? 'Saving...' : 'Save Configuration'}
            </button>
          </div>
        </form>
      </div>

      {/* Live OCPP Charger Gateway Simulator */}
      <div className="pg-admin-set__card" style={{ marginTop: '2rem' }}>
        <h2 style={{ fontSize: '1.15rem', color: '#f8fafc', marginBottom: '0.5rem' }}>
          Live OCPP Gateway Telemetry Simulator
        </h2>
        <p style={{ color: '#94a3b8', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
          Test and broadcast live hardware telemetry packets over <code>/v1/ocpp/*</code> endpoints.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
            <label className="pg-admin-set__label">Target Charger ID</label>
            <input
              type="text"
              className="pg-admin-set__input"
              value={ocppChargerId}
              onChange={(e) => setOcppChargerId(e.target.value)}
            />
          </div>
          <div>
            <label className="pg-admin-set__label">Status Notification</label>
            <select
              className="pg-admin-set__input"
              value={ocppStatus}
              onChange={(e) => setOcppStatus(e.target.value)}
            >
              <option value="Available">Available</option>
              <option value="Preparing">Preparing</option>
              <option value="Charging">Charging</option>
              <option value="SuspendedEVSE">SuspendedEVSE</option>
              <option value="Finishing">Finishing</option>
              <option value="Reserved">Reserved</option>
              <option value="Unavailable">Unavailable</option>
              <option value="Faulted">Faulted</option>
            </select>
          </div>
          <div>
            <label className="pg-admin-set__label">Meter Value (kWh)</label>
            <input
              type="number"
              step="0.1"
              className="pg-admin-set__input"
              value={meterKwh}
              onChange={(e) => setMeterKwh(Number(e.target.value))}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
          <button
            type="button"
            onClick={handleSendHeartbeat}
            className="pg-admin-set__btn"
            style={{ background: '#3b82f6' }}
          >
            Send Heartbeat
          </button>
          <button
            type="button"
            onClick={handleSendStatusNotification}
            className="pg-admin-set__btn"
            style={{ background: '#10b981' }}
          >
            Send Status Notification
          </button>
          <button
            type="button"
            onClick={handleSendMeterValues}
            className="pg-admin-set__btn"
            style={{ background: '#8b5cf6' }}
          >
            Send Meter Telemetry
          </button>
        </div>

        {ocppLog.length > 0 && (
          <div style={{ background: '#0b1120', borderRadius: '8px', padding: '1rem', border: '1px solid #1e293b' }}>
            <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '0.5rem', fontWeight: 600 }}>
              RECENT OCPP GATEWAY PACKETS
            </div>
            {ocppLog.map((log, idx) => (
              <div
                key={idx}
                style={{
                  fontSize: '0.82rem',
                  fontFamily: 'monospace',
                  padding: '0.35rem 0',
                  borderBottom: idx < ocppLog.length - 1 ? '1px solid #1e293b' : 'none',
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: '1rem',
                }}
              >
                <span style={{ color: '#38bdf8' }}>[{log.timestamp}] {log.action}</span>
                <span style={{ color: log.result.includes('Error') ? '#ef4444' : '#4ade80' }}>
                  {log.result}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminSettings;
