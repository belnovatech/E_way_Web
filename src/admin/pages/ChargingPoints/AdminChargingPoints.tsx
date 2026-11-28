import React, { useState, useEffect, useMemo } from 'react';
import { adminService } from '../../services/adminService';
import { AdminChargingPoint, AdminZone } from '../../types/admin';
import './AdminChargingPoints.css';

type ViewMode = 'table' | 'grid';
type StatusFilter = 'ALL' | 'Available' | 'Charging' | 'Reserved' | 'Maintenance' | 'Offline';

interface AddChargerForm {
  pointCode: string;
  zoneCode: string;
  chargerNumber: string;
  type: string;
  powerKw: string;
  connectorType: string;
  ocppId: string;
}

interface EditChargerForm {
  id: string;
  pointCode: string;
  powerKw: number;
  connectorType: string;
  type: string;
  status: string;
  ocppId: string;
}

const INITIAL_FORM: AddChargerForm = {
  pointCode: '',
  zoneCode: '',
  chargerNumber: '1',
  type: 'DC (Fast)',
  powerKw: '120 kW',
  connectorType: 'CCS2',
  ocppId: '',
};

export const AdminChargingPoints: React.FC = () => {
  const [points, setPoints] = useState<AdminChargingPoint[]>([]);
  const [zones, setZones] = useState<AdminZone[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [selectedZone, setSelectedZone] = useState<string>('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Detail Modal
  const [selectedPoint, setSelectedPoint] = useState<AdminChargingPoint | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Edit Modal
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState<EditChargerForm | null>(null);

  // Health Diagnostic Check Modal
  const [isHealthModalOpen, setIsHealthModalOpen] = useState(false);
  const [healthChecking, setHealthChecking] = useState(false);
  const [healthResult, setHealthResult] = useState<any>(null);

  const [zoneDropdownOpen, setZoneDropdownOpen] = useState(false);
  const [formData, setFormData] = useState<AddChargerForm>(INITIAL_FORM);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [chargersData, zonesData] = await Promise.all([
        adminService.getChargingPoints(),
        adminService.getZones(),
      ]);
      setPoints(chargersData);
      setZones(zonesData);
    } catch (err) {
      console.error('Failed to load charging points data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const showToast = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  // Compute counts based on all loaded points
  const counts = useMemo(() => {
    return {
      all: points.length,
      available: points.filter((p) => p.status === 'Available').length,
      charging: points.filter((p) => p.status === 'Charging').length,
      reserved: points.filter((p) => p.status === 'Reserved').length,
      maintenance: points.filter((p) => p.status === 'Maintenance').length,
      offline: points.filter((p) => p.status === 'Offline').length,
    };
  }, [points]);

  // Single data flow: filter based on status & zone
  const filteredPoints = useMemo(() => {
    return points.filter((p) => {
      const matchesStatus = statusFilter === 'ALL' || p.status === statusFilter;
      const matchesZone = selectedZone === 'ALL' || p.zoneCode === selectedZone;
      return matchesStatus && matchesZone;
    });
  }, [points, statusFilter, selectedZone]);

  const handleOpenAddModal = () => {
    const nextNum = points.length + 1;
    const nextCode = `CH-${String(nextNum).padStart(3, '0')}`;
    const defaultZone = zones.length > 0 ? zones[0].code : 'AP-Z01';
    setFormData({
      pointCode: nextCode,
      zoneCode: defaultZone,
      chargerNumber: '1',
      type: 'DC (Fast)',
      powerKw: '120 kW',
      connectorType: 'CCS2',
      ocppId: `OCPP-${defaultZone}-01`,
    });
    setFormError(null);
    setIsAddModalOpen(true);
  };

  const handleCloseAddModal = () => {
    setIsAddModalOpen(false);
    setFormError(null);
  };

  const handleZoneChangeInModal = (zoneCode: string) => {
    setFormData((prev) => ({
      ...prev,
      zoneCode,
      ocppId: `OCPP-${zoneCode}-${String(prev.chargerNumber || '01').padStart(2, '0')}`,
    }));
  };

  const handleChargerNumChange = (num: string) => {
    setFormData((prev) => ({
      ...prev,
      chargerNumber: num,
      ocppId: `OCPP-${prev.zoneCode || 'AP-Z01'}-${String(num || '01').padStart(2, '0')}`,
    }));
  };

  const handleSubmitAddCharger = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.pointCode.trim()) {
      setFormError('Charger ID is required.');
      return;
    }
    if (!formData.zoneCode) {
      setFormError('Please select a zone.');
      return;
    }

    setIsSubmitting(true);
    try {
      const powerNumeric = parseInt(formData.powerKw.replace(/\D/g, ''), 10) || 120;
      const typeCategory = formData.type.includes('AC') ? 'AC' : 'DC';
      const matchedZone = zones.find((z) => z.code === formData.zoneCode);

      const created = await adminService.createChargingPoint({
        id: formData.pointCode.trim(),
        pointCode: formData.pointCode.trim(),
        zoneCode: formData.zoneCode,
        zoneName: matchedZone?.name || 'Vijayawada Central',
        stationName: matchedZone?.name || 'Vijayawada Central Hub',
        city: matchedZone?.city || 'Vijayawada',
        type: typeCategory,
        chargerType: formData.type,
        powerKw: powerNumeric,
        connectorType: formData.connectorType,
        status: 'Available',
        chargerNumber: parseInt(formData.chargerNumber, 10) || 1,
        ocppId: formData.ocppId.trim(),
      });

      setPoints((prev) => [created, ...prev]);
      setIsAddModalOpen(false);
      showToast(`Charger ${created.pointCode} created successfully!`);
    } catch (err: any) {
      setFormError(err.message || 'Failed to add charger. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Open Edit Modal
  const handleOpenEdit = (point: AdminChargingPoint) => {
    setEditForm({
      id: point.id,
      pointCode: point.pointCode || point.id,
      powerKw: point.powerKw || 120,
      connectorType: point.connectorType || 'CCS2',
      type: point.type || 'DC',
      status: point.status || 'Available',
      ocppId: point.ocppId || `OCPP-${point.zoneCode}-01`,
    });
    setIsEditModalOpen(true);
  };

  // Submit Edit
  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editForm) return;

    setIsSubmitting(true);
    try {
      const updated = await adminService.updateChargingPoint(editForm.id, {
        powerKw: editForm.powerKw,
        connectorType: editForm.connectorType,
        status: editForm.status as any,
        ocppId: editForm.ocppId,
        type: editForm.type,
      });

      setPoints((prev) =>
        prev.map((p) => (p.id === editForm.id ? { ...p, ...updated } : p))
      );
      setIsEditModalOpen(false);
      showToast(`Charger ${editForm.pointCode} updated successfully.`);
    } catch (err: any) {
      alert(err.message || 'Failed to update charging point.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Quick Online/Offline/Maintenance Toggle
  const handleToggleStatus = async (point: AdminChargingPoint, newStatus: 'Available' | 'Offline' | 'Maintenance') => {
    try {
      await adminService.updateChargingPoint(point.id, { status: newStatus });
      setPoints((prev) =>
        prev.map((p) => (p.id === point.id ? { ...p, status: newStatus } : p))
      );
      showToast(`${point.pointCode || point.id} status changed to ${newStatus}.`);
    } catch (err: any) {
      alert(`Failed to change status: ${err.message}`);
    }
  };

  // Run Health Check Diagnostic
  const handleRunHealthCheck = async (point: AdminChargingPoint) => {
    setSelectedPoint(point);
    setIsHealthModalOpen(true);
    setHealthChecking(true);
    setHealthResult(null);

    try {
      const chargerRef = point.pointCode || point.id;
      const res = await adminService.validateCharger(chargerRef);
      setHealthResult(res);
    } catch (e: any) {
      setHealthResult({
        valid: false,
        chargerId: point.pointCode || point.id,
        status: 'Unreachable',
        error: e.message || 'Diagnostic ping failed.',
      });
    } finally {
      setHealthChecking(false);
    }
  };

  // Update condition after successful repair
  const handleMarkConditionHealthy = async () => {
    if (!selectedPoint) return;
    await handleToggleStatus(selectedPoint, 'Available');
    setIsHealthModalOpen(false);
  };

  const handleViewPoint = (point: AdminChargingPoint) => {
    setSelectedPoint(point);
    setIsDetailModalOpen(true);
  };

  const zoneOptions = [
    { code: 'ALL', label: 'All Zones' },
    { code: 'AP-Z01', label: 'AP-Z01 · Vijayawada' },
    { code: 'AP-Z02', label: 'AP-Z02 · Visakhapatnam' },
    { code: 'AP-Z03', label: 'AP-Z03 · Tirupati' },
    { code: 'AP-Z04', label: 'AP-Z04 · Guntur' },
    { code: 'AP-Z05', label: 'AP-Z05 · Nellore' },
    { code: 'AP-Z06', label: 'AP-Z06 · Kurnool' },
    { code: 'AP-Z07', label: 'AP-Z07 · Rajahmundry' },
    { code: 'AP-Z08', label: 'AP-Z08 · Amaravati' },
  ];

  const getSelectedZoneLabel = () => {
    const found = zoneOptions.find((z) => z.code === selectedZone);
    return found ? found.label : 'All Zones';
  };

  return (
    <div className="pg-admin-charging-points-page">
      {/* Toast feedback */}
      {successMessage && (
        <div className="pg-admin-charging-points-toast">
          <span>⚡ {successMessage}</span>
        </div>
      )}

      {/* Header matching Admin Design */}
      <div className="pg-admin-charging-points-header">
        <div className="pg-admin-charging-points-header-left">
          <div className="pg-admin-charging-points-breadcrumb">
            OPERATIONS &gt; CHARGING NETWORK
          </div>
          <h1 className="pg-admin-charging-points-title">Charging Point Controls</h1>
          <p className="pg-admin-charging-points-subtitle">
            Manage operational hardware, online/offline status, diagnostic health checks, and field availability
          </p>
        </div>

        <button
          type="button"
          className="pg-admin-charging-points-add-btn"
          onClick={handleOpenAddModal}
        >
          <span className="pg-admin-charging-points-add-icon">⚡</span>
          <span>Add Charging Point</span>
        </button>
      </div>

      {/* Filter Bar with Zone Dropdown & Status Pills */}
      <div className="pg-admin-charging-points-filter-bar">
        {/* Zone Dropdown */}
        <div className="pg-admin-charging-points-zone-picker">
          <button
            type="button"
            className="pg-admin-charging-points-zone-btn"
            onClick={() => setZoneDropdownOpen(!zoneDropdownOpen)}
            aria-expanded={zoneDropdownOpen}
          >
            <span>{getSelectedZoneLabel()}</span>
            <span className="pg-admin-charging-points-zone-chevron">▼</span>
          </button>

          {zoneDropdownOpen && (
            <div className="pg-admin-charging-points-zone-menu">
              {zoneOptions.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  className={`pg-admin-charging-points-zone-item ${selectedZone === opt.code ? 'pg-admin-charging-points-zone-item--active' : ''
                    }`}
                  onClick={() => {
                    setSelectedZone(opt.code);
                    setZoneDropdownOpen(false);
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Status Filter Tabs with Counts */}
        <div className="pg-admin-charging-points-status-tabs">
          <button
            type="button"
            className={`pg-admin-charging-points-tab ${statusFilter === 'ALL' ? 'pg-admin-charging-points-tab--active' : ''}`}
            onClick={() => setStatusFilter('ALL')}
          >
            All ({counts.all})
          </button>
          <button
            type="button"
            className={`pg-admin-charging-points-tab ${statusFilter === 'Available' ? 'pg-admin-charging-points-tab--active' : ''}`}
            onClick={() => setStatusFilter('Available')}
          >
            Online ({counts.available})
          </button>
          <button
            type="button"
            className={`pg-admin-charging-points-tab ${statusFilter === 'Charging' ? 'pg-admin-charging-points-tab--active' : ''}`}
            onClick={() => setStatusFilter('Charging')}
          >
            Charging ({counts.charging})
          </button>
          <button
            type="button"
            className={`pg-admin-charging-points-tab ${statusFilter === 'Maintenance' ? 'pg-admin-charging-points-tab--active' : ''}`}
            onClick={() => setStatusFilter('Maintenance')}
          >
            Maintenance ({counts.maintenance})
          </button>
          <button
            type="button"
            className={`pg-admin-charging-points-tab ${statusFilter === 'Offline' ? 'pg-admin-charging-points-tab--active' : ''}`}
            onClick={() => setStatusFilter('Offline')}
          >
            Offline ({counts.offline})
          </button>
        </div>

        {/* View Mode Toggle */}
        <div className="pg-admin-charging-points-view-toggles">
          <button
            type="button"
            className={`pg-admin-charging-points-view-btn ${viewMode === 'table' ? 'pg-admin-charging-points-view-btn--active' : ''}`}
            onClick={() => setViewMode('table')}
            title="Table View"
          >
            ☰
          </button>
          <button
            type="button"
            className={`pg-admin-charging-points-view-btn ${viewMode === 'grid' ? 'pg-admin-charging-points-view-btn--active' : ''}`}
            onClick={() => setViewMode('grid')}
            title="Grid View"
          >
            ☷
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {isLoading ? (
        <div className="pg-admin-charging-points-loading">Loading charging points from live network...</div>
      ) : filteredPoints.length === 0 ? (
        <div className="pg-admin-charging-points-empty">
          <div className="pg-admin-charging-points-empty-icon">⚡</div>
          <h3>No Charging Points Match Criteria</h3>
          <p>No operational charging units found matching the selected zone and status filters.</p>
        </div>
      ) : viewMode === 'table' ? (
        <div className="pg-admin-charging-points-table-card">
          <div className="pg-admin-charging-points-table-responsive">
            <table className="pg-admin-charging-points-table">
              <thead>
                <tr>
                  <th>CHARGER ID</th>
                  <th>ZONE & STATION</th>
                  <th>TYPE</th>
                  <th>POWER</th>
                  <th>CONNECTOR</th>
                  <th>STATUS</th>
                  <th>CURRENT SESSION</th>
                  <th style={{ textAlign: 'right' }}>ACTIONS & HARDWARE CONTROLS</th>
                </tr>
              </thead>
              <tbody>
                {filteredPoints.map((point) => {
                  const isCharging = point.status === 'Charging';
                  const isOffline = point.status === 'Offline';
                  return (
                    <tr key={point.id}>
                      {/* CHARGER ID */}
                      <td>
                        <span className="pg-admin-charging-points-id-text">{point.pointCode || point.id}</span>
                      </td>

                      {/* ZONE */}
                      <td>
                        <div className="pg-admin-charging-points-zone-cell">
                          <span className="pg-admin-charging-points-zone-code">{point.zoneCode}</span>
                          <span className="pg-admin-charging-points-zone-name">{point.city || point.zoneName || 'Vijayawada'}</span>
                        </div>
                      </td>

                      {/* TYPE */}
                      <td>
                        <span
                          className={`pg-admin-charging-points-type-badge ${point.type === 'DC'
                              ? 'pg-admin-charging-points-type-badge--dc'
                              : 'pg-admin-charging-points-type-badge--ac'
                            }`}
                        >
                          {point.type || 'DC'}
                        </span>
                      </td>

                      {/* POWER */}
                      <td>
                        <span className="pg-admin-charging-points-power-text">{point.powerKw} kW</span>
                      </td>

                      {/* CONNECTOR */}
                      <td>
                        <span className="pg-admin-charging-points-connector-text">{point.connectorType}</span>
                      </td>

                      {/* STATUS */}
                      <td>
                        <span
                          className={`pg-admin-charging-points-status-pill pg-admin-charging-points-status--${point.status.toLowerCase()}`}
                        >
                          <span className="pg-admin-charging-points-status-dot" />
                          <span>{point.status}</span>
                        </span>
                      </td>

                      {/* CURRENT SESSION */}
                      <td>
                        {isCharging && point.activeSession ? (
                          <div className="pg-admin-charging-points-session-cell">
                            <span className="pg-admin-charging-points-session-driver">
                              {point.activeSession.driverName || 'EV Driver'}
                            </span>
                            <span className="pg-admin-charging-points-session-metrics">
                              {point.activeSession.energyDeliveredKWh} kWh · {point.activeSession.durationMinutes}m · ₹{point.activeSession.currentCostINR}
                            </span>
                          </div>
                        ) : (
                          <span className="pg-admin-charging-points-dash">—</span>
                        )}
                      </td>

                      {/* ACTIONS & HARDWARE CONTROLS */}
                      <td style={{ textAlign: 'right' }}>
                        <div className="pg-admin-charging-points-actions-group">
                          {/* Diagnostic Health Check */}
                          <button
                            type="button"
                            className="pg-admin-cp-icon-btn pg-admin-cp-icon-btn--health"
                            title="Run Diagnostic Health Check"
                            onClick={() => handleRunHealthCheck(point)}
                          >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                            </svg>
                          </button>

                          {/* Edit Details */}
                          <button
                            type="button"
                            className="pg-admin-cp-icon-btn"
                            title="Edit Charging Point"
                            onClick={() => handleOpenEdit(point)}
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
                            </svg>
                          </button>

                          {/* Online / Offline Switch */}
                          {isOffline ? (
                            <button
                              type="button"
                              className="pg-admin-cp-toggle-pill pg-admin-cp-toggle-pill--online"
                              title="Bring Online"
                              onClick={() => handleToggleStatus(point, 'Available')}
                            >
                              Online
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="pg-admin-cp-toggle-pill pg-admin-cp-toggle-pill--offline"
                              title="Take Offline"
                              onClick={() => handleToggleStatus(point, 'Offline')}
                            >
                              Offline
                            </button>
                          )}

                          {/* Maintenance Toggle */}
                          {point.status !== 'Maintenance' && (
                            <button
                              type="button"
                              className="pg-admin-cp-toggle-pill pg-admin-cp-toggle-pill--maint"
                              title="Flag for Maintenance"
                              onClick={() => handleToggleStatus(point, 'Maintenance')}
                            >
                              Maint.
                            </button>
                          )}

                          {/* View Info */}
                          <button
                            type="button"
                            className="pg-admin-cp-icon-btn"
                            title="View Info"
                            onClick={() => handleViewPoint(point)}
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <circle cx="12" cy="12" r="10" />
                              <line x1="12" y1="16" x2="12" y2="12" />
                              <line x1="12" y1="8" x2="12.01" y2="8" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* GRID VIEW */
        <div className="pg-admin-charging-points-grid">
          {filteredPoints.map((point) => {
            const isCharging = point.status === 'Charging';
            const isOffline = point.status === 'Offline';
            return (
              <div key={point.id} className="pg-admin-charging-points-grid-card">
                <div className="pg-admin-charging-points-grid-card-header">
                  <span className="pg-admin-charging-points-grid-card-id">{point.pointCode || point.id}</span>
                  <span
                    className={`pg-admin-charging-points-status-pill pg-admin-charging-points-status--${point.status.toLowerCase()}`}
                  >
                    <span className="pg-admin-charging-points-status-dot" />
                    <span>{point.status}</span>
                  </span>
                </div>

                <div className="pg-admin-charging-points-grid-card-power">
                  {point.powerKw} kW · {point.connectorType}
                </div>

                <div className="pg-admin-charging-points-grid-card-session">
                  {isCharging && point.activeSession ? (
                    <div className="pg-admin-charging-points-grid-session-info">
                      <div className="pg-admin-charging-points-grid-driver">
                        {point.activeSession.driverName || 'EV Driver'}
                      </div>
                      <div className="pg-admin-charging-points-grid-metrics">
                        <span>{point.activeSession.energyDeliveredKWh} kWh</span>
                        <span>₹{point.activeSession.currentCostINR}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="pg-admin-charging-points-grid-note">
                      Zone: {point.zoneCode} · {point.city}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                  <button
                    type="button"
                    className="pg-admin-cp-toggle-pill"
                    style={{ flex: 1, fontSize: '0.75rem', background: '#f1f5f9', color: '#0f172a' }}
                    onClick={() => handleRunHealthCheck(point)}
                  >
                    Diagnostic
                  </button>
                  <button
                    type="button"
                    className="pg-admin-cp-toggle-pill"
                    style={{ flex: 1, fontSize: '0.75rem', background: '#f1f5f9', color: '#0f172a' }}
                    onClick={() => handleOpenEdit(point)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className={`pg-admin-cp-toggle-pill ${isOffline ? 'pg-admin-cp-toggle-pill--online' : 'pg-admin-cp-toggle-pill--offline'}`}
                    style={{ flex: 1, fontSize: '0.75rem' }}
                    onClick={() => handleToggleStatus(point, isOffline ? 'Available' : 'Offline')}
                  >
                    {isOffline ? 'Online' : 'Offline'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* HEALTH DIAGNOSTIC MODAL */}
      {isHealthModalOpen && selectedPoint && (
        <div className="pg-admin-charging-point-modal-overlay">
          <div className="pg-admin-charging-point-modal" style={{ maxWidth: 480 }} role="dialog">
            <div className="pg-admin-charging-point-modal-header">
              <h2 className="pg-admin-charging-point-modal-title">
                Hardware Diagnostic: {selectedPoint.pointCode || selectedPoint.id}
              </h2>
              <button
                type="button"
                className="pg-admin-charging-point-modal-close"
                onClick={() => setIsHealthModalOpen(false)}
              >
                ✕
              </button>
            </div>

            <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {healthChecking ? (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
                  <div style={{ fontSize: '1.5rem', marginBottom: 8 }}>⚡</div>
                  Pinging charger controller via OCPP telemetry gateway...
                </div>
              ) : healthResult ? (
                <div>
                  <div
                    style={{
                      background: healthResult.valid !== false ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                      border: `1px solid ${healthResult.valid !== false ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
                      borderRadius: 8,
                      padding: 12,
                      marginBottom: 14,
                      color: healthResult.valid !== false ? '#10b981' : '#ef4444',
                      fontWeight: 600,
                    }}
                  >
                    {healthResult.valid !== false
                      ? '✓ Charger Controller Responsive & Healthy'
                      : `✕ Diagnostic Alert: ${healthResult.error || 'Charger unresponsive'}`}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: '0.85rem' }}>
                    <div>
                      <span style={{ color: '#64748b' }}>Point Code:</span>
                      <div style={{ fontWeight: 700, color: '#0f172a' }}>{selectedPoint.pointCode || selectedPoint.id}</div>
                    </div>
                    <div>
                      <span style={{ color: '#64748b' }}>Rated Capacity:</span>
                      <div style={{ fontWeight: 700, color: '#0284c7' }}>{selectedPoint.powerKw} kW ({selectedPoint.connectorType})</div>
                    </div>
                    <div>
                      <span style={{ color: '#64748b' }}>OCPP Status:</span>
                      <div style={{ fontWeight: 700, color: selectedPoint.status === 'Available' ? '#10b981' : '#f59e0b' }}>
                        {selectedPoint.status}
                      </div>
                    </div>
                    <div>
                      <span style={{ color: '#64748b' }}>Last Heartbeat:</span>
                      <div style={{ fontWeight: 700, color: '#0f172a' }}>Just now</div>
                    </div>
                  </div>

                  <div style={{ marginTop: 20, display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="pg-admin-charging-points-add-btn"
                      style={{ flex: 1, justifyContent: 'center' }}
                      onClick={handleMarkConditionHealthy}
                    >
                      Update Condition to Operational
                    </button>
                    <button
                      type="button"
                      className="pg-admin-cp-toggle-pill pg-admin-cp-toggle-pill--maint"
                      style={{ padding: '9px 18px', fontSize: '13px' }}
                      onClick={() => handleToggleStatus(selectedPoint, 'Maintenance')}
                    >
                      Mark Maintenance
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* EDIT CHARGER MODAL */}
      {isEditModalOpen && editForm && (
        <div className="pg-admin-charging-point-modal-overlay">
          <div className="pg-admin-charging-point-modal" role="dialog">
            <div className="pg-admin-charging-point-modal-header">
              <h2 className="pg-admin-charging-point-modal-title">
                Edit Charging Point {editForm.pointCode}
              </h2>
              <button
                type="button"
                className="pg-admin-charging-point-modal-close"
                onClick={() => setIsEditModalOpen(false)}
              >
                ✕
              </button>
            </div>

            <form className="pg-admin-charging-point-modal-form" onSubmit={handleSaveEdit}>
              <div className="pg-admin-charging-point-modal-field">
                <label className="pg-admin-charging-point-modal-label">Power (kW)</label>
                <input
                  type="number"
                  className="pg-admin-charging-point-modal-input"
                  value={editForm.powerKw}
                  onChange={(e) => setEditForm({ ...editForm, powerKw: Number(e.target.value) })}
                  required
                />
              </div>

              <div className="pg-admin-charging-point-modal-field">
                <label className="pg-admin-charging-point-modal-label">Connector Type</label>
                <select
                  className="pg-admin-charging-point-modal-select"
                  value={editForm.connectorType}
                  onChange={(e) => setEditForm({ ...editForm, connectorType: e.target.value })}
                >
                  <option value="CCS2">CCS2</option>
                  <option value="Type 2">Type 2</option>
                  <option value="CHAdeMO">CHAdeMO</option>
                  <option value="GB/T">GB/T</option>
                </select>
              </div>

              <div className="pg-admin-charging-point-modal-field">
                <label className="pg-admin-charging-point-modal-label">Current Type</label>
                <select
                  className="pg-admin-charging-point-modal-select"
                  value={editForm.type}
                  onChange={(e) => setEditForm({ ...editForm, type: e.target.value })}
                >
                  <option value="DC">DC (Fast)</option>
                  <option value="AC">AC (Standard)</option>
                </select>
              </div>

              <div className="pg-admin-charging-point-modal-field">
                <label className="pg-admin-charging-point-modal-label">Operational Status</label>
                <select
                  className="pg-admin-charging-point-modal-select"
                  value={editForm.status}
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                >
                  <option value="Available">Available / Online</option>
                  <option value="Offline">Offline</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Reserved">Reserved</option>
                </select>
              </div>

              <div className="pg-admin-charging-point-modal-field pg-admin-charging-point-modal-field--full">
                <label className="pg-admin-charging-point-modal-label">OCPP ID</label>
                <input
                  type="text"
                  className="pg-admin-charging-point-modal-input"
                  value={editForm.ocppId}
                  onChange={(e) => setEditForm({ ...editForm, ocppId: e.target.value })}
                  required
                />
              </div>

              <button
                type="submit"
                className="pg-admin-charging-point-modal-submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Saving...' : 'Save Configuration'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ADD CHARGING POINT MODAL */}
      {isAddModalOpen && (
        <div className="pg-admin-charging-point-modal-overlay">
          <div className="pg-admin-charging-point-modal" role="dialog" aria-modal="true" aria-labelledby="add-charger-title">
            <div className="pg-admin-charging-point-modal-header">
              <h2 id="add-charger-title" className="pg-admin-charging-point-modal-title">
                Add Charging Point
              </h2>
              <button
                type="button"
                className="pg-admin-charging-point-modal-close"
                onClick={handleCloseAddModal}
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="pg-admin-charging-point-modal-error">
                {formError}
              </div>
            )}

            <form className="pg-admin-charging-point-modal-form" onSubmit={handleSubmitAddCharger}>
              <div className="pg-admin-charging-point-modal-field">
                <label className="pg-admin-charging-point-modal-label">Charger ID</label>
                <input
                  type="text"
                  className="pg-admin-charging-point-modal-input"
                  placeholder="CH-081"
                  value={formData.pointCode}
                  onChange={(e) => setFormData({ ...formData, pointCode: e.target.value })}
                  required
                />
              </div>

              <div className="pg-admin-charging-point-modal-field">
                <label className="pg-admin-charging-point-modal-label">Zone</label>
                <select
                  className="pg-admin-charging-point-modal-select"
                  value={formData.zoneCode}
                  onChange={(e) => handleZoneChangeInModal(e.target.value)}
                  required
                >
                  <option value="" disabled>Select Zone</option>
                  <option value="AP-Z01">AP-Z01 · Vijayawada</option>
                  <option value="AP-Z02">AP-Z02 · Visakhapatnam</option>
                  <option value="AP-Z03">AP-Z03 · Tirupati</option>
                  <option value="AP-Z04">AP-Z04 · Guntur</option>
                  <option value="AP-Z05">AP-Z05 · Nellore</option>
                  <option value="AP-Z06">AP-Z06 · Kurnool</option>
                  <option value="AP-Z07">AP-Z07 · Rajahmundry</option>
                  <option value="AP-Z08">AP-Z08 · Amaravati</option>
                </select>
              </div>

              <div className="pg-admin-charging-point-modal-field">
                <label className="pg-admin-charging-point-modal-label">Charger Number</label>
                <input
                  type="number"
                  className="pg-admin-charging-point-modal-input"
                  placeholder="1"
                  min="1"
                  value={formData.chargerNumber}
                  onChange={(e) => handleChargerNumChange(e.target.value)}
                  required
                />
              </div>

              <div className="pg-admin-charging-point-modal-field">
                <label className="pg-admin-charging-point-modal-label">Type</label>
                <select
                  className="pg-admin-charging-point-modal-select"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  required
                >
                  <option value="DC (Fast)">DC (Fast)</option>
                  <option value="AC (Standard)">AC (Standard)</option>
                  <option value="DC (Ultra-Fast 150kW)">DC (Ultra-Fast 150kW)</option>
                </select>
              </div>

              <div className="pg-admin-charging-point-modal-field">
                <label className="pg-admin-charging-point-modal-label">Power (kW)</label>
                <select
                  className="pg-admin-charging-point-modal-select"
                  value={formData.powerKw}
                  onChange={(e) => setFormData({ ...formData, powerKw: e.target.value })}
                  required
                >
                  <option value="120 kW">120 kW</option>
                  <option value="60 kW">60 kW</option>
                  <option value="150 kW">150 kW</option>
                  <option value="50 kW">50 kW</option>
                  <option value="22 kW">22 kW</option>
                </select>
              </div>

              <div className="pg-admin-charging-point-modal-field">
                <label className="pg-admin-charging-point-modal-label">Connector</label>
                <select
                  className="pg-admin-charging-point-modal-select"
                  value={formData.connectorType}
                  onChange={(e) => setFormData({ ...formData, connectorType: e.target.value })}
                  required
                >
                  <option value="CCS2">CCS2</option>
                  <option value="Type 2">Type 2</option>
                  <option value="CHAdeMO">CHAdeMO</option>
                  <option value="GB/T">GB/T</option>
                </select>
              </div>

              <div className="pg-admin-charging-point-modal-field pg-admin-charging-point-modal-field--full">
                <label className="pg-admin-charging-point-modal-label">OCPP ID</label>
                <input
                  type="text"
                  className="pg-admin-charging-point-modal-input"
                  placeholder="OCPP-AP-Z01-01"
                  value={formData.ocppId}
                  onChange={(e) => setFormData({ ...formData, ocppId: e.target.value })}
                  required
                />
              </div>

              <button
                type="submit"
                className="pg-admin-charging-point-modal-submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <span>Adding...</span>
                ) : (
                  <>
                    <span>⚡</span>
                    <span>Add Charger</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* DETAIL / VIEW MODAL */}
      {isDetailModalOpen && selectedPoint && (
        <div className="pg-admin-charging-point-modal-overlay">
          <div className="pg-admin-charging-point-modal pg-admin-charging-point-modal--detail" role="dialog">
            <div className="pg-admin-charging-point-modal-header">
              <div>
                <h2 className="pg-admin-charging-point-modal-title">
                  {selectedPoint.pointCode || selectedPoint.id} Details
                </h2>
                <p className="pg-admin-cp-detail-sub">{selectedPoint.stationName} ({selectedPoint.zoneCode})</p>
              </div>
              <button
                type="button"
                className="pg-admin-charging-point-modal-close"
                onClick={() => setIsDetailModalOpen(false)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="pg-admin-cp-detail-grid">
              <div className="pg-admin-cp-detail-item">
                <span className="pg-admin-cp-detail-label">Status</span>
                <span className={`pg-admin-charging-points-status-pill pg-admin-charging-points-status--${selectedPoint.status.toLowerCase()}`}>
                  <span className="pg-admin-charging-points-status-dot" />
                  <span>{selectedPoint.status}</span>
                </span>
              </div>
              <div className="pg-admin-cp-detail-item">
                <span className="pg-admin-cp-detail-label">Power & Plug</span>
                <span className="pg-admin-cp-detail-val">{selectedPoint.powerKw} kW · {selectedPoint.connectorType}</span>
              </div>
              <div className="pg-admin-cp-detail-item">
                <span className="pg-admin-cp-detail-label">OCPP ID</span>
                <span className="pg-admin-cp-detail-val">{selectedPoint.ocppId || `OCPP-${selectedPoint.zoneCode}-01`}</span>
              </div>
              <div className="pg-admin-cp-detail-item">
                <span className="pg-admin-cp-detail-label">Rate / kWh</span>
                <span className="pg-admin-cp-detail-val">₹{selectedPoint.ratePerKWh || 12} / kWh</span>
              </div>
              <div className="pg-admin-cp-detail-item">
                <span className="pg-admin-cp-detail-label">Last Ping</span>
                <span className="pg-admin-cp-detail-val">{selectedPoint.lastPingTime || '2 min ago'}</span>
              </div>
              <div className="pg-admin-cp-detail-item">
                <span className="pg-admin-cp-detail-label">City / State</span>
                <span className="pg-admin-cp-detail-val">{selectedPoint.city || 'Vijayawada'}, Andhra Pradesh</span>
              </div>

              {selectedPoint.status === 'Charging' && selectedPoint.activeSession && (
                <div className="pg-admin-cp-detail-session-box">
                  <h4>Active Charging Session</h4>
                  <div className="pg-admin-cp-detail-session-row">
                    <span>Driver:</span>
                    <strong>{selectedPoint.activeSession.driverName || 'EV Driver'}</strong>
                  </div>
                  <div className="pg-admin-cp-detail-session-row">
                    <span>Vehicle Plate:</span>
                    <strong>{selectedPoint.activeSession.vehiclePlate}</strong>
                  </div>
                  <div className="pg-admin-cp-detail-session-row">
                    <span>Energy Delivered:</span>
                    <strong>{selectedPoint.activeSession.energyDeliveredKWh} kWh</strong>
                  </div>
                  <div className="pg-admin-cp-detail-session-row">
                    <span>Duration:</span>
                    <strong>{selectedPoint.activeSession.durationMinutes} minutes</strong>
                  </div>
                  <div className="pg-admin-cp-detail-session-row">
                    <span>Current Cost:</span>
                    <strong>₹{selectedPoint.activeSession.currentCostINR}</strong>
                  </div>
                </div>
              )}
            </div>

            <div className="pg-admin-cp-detail-actions">
              <button
                type="button"
                className="pg-admin-cp-detail-close-btn"
                onClick={() => setIsDetailModalOpen(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminChargingPoints;
