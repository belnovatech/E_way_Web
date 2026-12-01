import React, { useState, useEffect, useMemo } from 'react';
import { adminService } from '../../services/adminService';
import { AdminChargingPoint, AdminTariffPlan, AdminZone } from '../../types/admin';
import { AdminStation } from '../../../api/services/admin/adminZonesStationsService';
import './AdminChargingPoints.css';

type ViewMode = 'table' | 'grid';
type StatusFilter = 'ALL' | 'Available' | 'Charging' | 'Reserved' | 'Maintenance' | 'Offline';

interface AddChargerForm {
  pointCode: string;
  zoneCode: string;
  stationId: string;
  displayName: string;
  chargerNumber: string;
  type: string;
  powerKw: string;
  connectorType: string;
  ocppId: string;
}

interface EditChargerForm {
  id: string;
  pointCode: string;
  displayName: string;
  powerKw: number;
  connectorType: string;
  type: string;
  status: string;
  ocppId: string;
}

const INITIAL_FORM: AddChargerForm = {
  pointCode: '',
  zoneCode: '',
  stationId: '',
  displayName: '',
  chargerNumber: '1',
  type: 'DC (Fast)',
  powerKw: '120 kW',
  connectorType: 'CCS2',
  ocppId: '',
};

export const AdminChargingPoints: React.FC = () => {
  const [points, setPoints] = useState<AdminChargingPoint[]>([]);
  const [zones, setZones] = useState<AdminZone[]>([]);
  const [stations, setStations] = useState<AdminStation[]>([]);
  const [tariffs, setTariffs] = useState<AdminTariffPlan[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [selectedZone, setSelectedZone] = useState<string>('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Detail Modal
  const [selectedPoint, setSelectedPoint] = useState<AdminChargingPoint | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [stoppingSessionId, setStoppingSessionId] = useState<string | null>(null);

  // Edit Modal
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState<EditChargerForm | null>(null);

  // Tariff Quick Management Modal
  const [isTariffModalOpen, setIsTariffModalOpen] = useState(false);
  const [savingTariffId, setSavingTariffId] = useState<string | null>(null);
  const [tariffRatesDraft, setTariffRatesDraft] = useState<Record<string, string>>({});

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
    setActionError(null);
    try {
      const [chargersData, zonesData, stationsData, tariffsData] = await Promise.all([
        adminService.getChargingPoints(),
        adminService.getZones(),
        adminService.getStations().catch(() => []),
        adminService.getTariffs().catch(() => []),
      ]);
      setPoints(chargersData);
      setZones(zonesData);
      setStations(stationsData);
      setTariffs(tariffsData);
      const draft: Record<string, string> = {};
      tariffsData.forEach((t) => {
        draft[t.id] = String(t.ratePerKWhINR ?? t.standardRateINR ?? 12);
      });
      setTariffRatesDraft(draft);
    } catch (err: any) {
      setActionError(err?.message || 'Failed to load charging points from backend.');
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

  const stationsForModalZone = useMemo(() => {
    if (!formData.zoneCode) return stations;
    const matchedZone = zones.find((z) => z.code === formData.zoneCode);
    const filtered = stations.filter(
      (s) =>
        s.zoneCode === formData.zoneCode ||
        (matchedZone && String(s.zoneId) === String(matchedZone.id))
    );
    return filtered.length > 0 ? filtered : stations;
  }, [stations, zones, formData.zoneCode]);

  const handleOpenAddModal = () => {
    const nextNum = points.length + 1;
    const nextCode = `CH-${String(nextNum).padStart(3, '0')}`;
    const defaultZone = zones.length > 0 ? zones[0].code : '';
    const defaultStation =
      stations.find((s) => s.zoneCode === defaultZone) || stations[0];
    setFormData({
      pointCode: nextCode,
      zoneCode: defaultZone,
      stationId: defaultStation ? String(defaultStation.id) : '',
      displayName: defaultStation?.name || '',
      chargerNumber: '1',
      type: 'DC (Fast)',
      powerKw: '120 kW',
      connectorType: 'CCS2',
      ocppId: defaultZone ? `OCPP-${defaultZone}-01` : '',
    });
    setFormError(null);
    setIsAddModalOpen(true);
  };

  const handleCloseAddModal = () => {
    setIsAddModalOpen(false);
    setFormError(null);
  };

  const handleZoneChangeInModal = (zoneCode: string) => {
    const matchedZone = zones.find((z) => z.code === zoneCode);
    const matchingStation =
      stations.find(
        (s) =>
          s.zoneCode === zoneCode ||
          (matchedZone && String(s.zoneId) === String(matchedZone.id))
      ) || stations[0];
    setFormData((prev) => ({
      ...prev,
      zoneCode,
      stationId: matchingStation ? String(matchingStation.id) : prev.stationId,
      displayName: matchingStation?.name || matchedZone?.name || prev.displayName,
      ocppId: `OCPP-${zoneCode}-${String(prev.chargerNumber || '01').padStart(2, '0')}`,
    }));
  };

  const handleChargerNumChange = (num: string) => {
    setFormData((prev) => ({
      ...prev,
      chargerNumber: num,
      ocppId: `OCPP-${prev.zoneCode || 'ZONE'}-${String(num || '01').padStart(2, '0')}`,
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
      const matchedStation = stations.find((s) => String(s.id) === String(formData.stationId));

      const created = await adminService.createChargingPoint({
        id: formData.pointCode.trim(),
        pointCode: formData.pointCode.trim(),
        stationId: matchedStation && !Number.isNaN(Number(matchedStation.id))
          ? Number(matchedStation.id)
          : null,
        zoneId: matchedZone && !Number.isNaN(Number(matchedZone.id))
          ? Number(matchedZone.id)
          : null,
        zoneCode: formData.zoneCode,
        zoneName: matchedZone?.name || '',
        stationName: matchedStation?.name || formData.displayName.trim() || matchedZone?.name || 'Charging Hub',
        displayName: formData.displayName.trim() || matchedStation?.name || null,
        city: matchedStation?.city || matchedZone?.city || '',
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
    setEditError(null);
    setEditForm({
      id: point.id,
      pointCode: point.pointCode || point.id,
      displayName: point.stationName || '',
      powerKw: point.powerKw || 120,
      connectorType: point.connectorType || 'CCS2',
      type: point.type || 'DC',
      status: point.status || 'Available',
      ocppId: point.ocppId || '',
    });
    setIsEditModalOpen(true);
  };

  // Submit Edit
  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editForm) return;

    setIsSubmitting(true);
    setEditError(null);
    try {
      const updated = await adminService.updateChargingPoint(editForm.id, {
        powerKw: editForm.powerKw,
        connectorType: editForm.connectorType,
        status: editForm.status as any,
        ocppId: editForm.ocppId,
        displayName: editForm.displayName.trim() || null,
        type: editForm.type,
      });

      setPoints((prev) =>
        prev.map((p) => (p.id === editForm.id ? { ...p, ...updated } : p))
      );
      setIsEditModalOpen(false);
      showToast(`Charger ${editForm.pointCode} updated successfully.`);
    } catch (err: any) {
      setEditError(err.message || 'Failed to update charging point.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Quick Online/Offline/Maintenance Toggle
  const handleToggleStatus = async (point: AdminChargingPoint, newStatus: 'Available' | 'Offline' | 'Maintenance') => {
    setActionError(null);
    try {
      await adminService.updateChargingPoint(point.id, { status: newStatus });
      setPoints((prev) =>
        prev.map((p) => (p.id === point.id ? { ...p, status: newStatus } : p))
      );
      if (selectedPoint && selectedPoint.id === point.id) {
        setSelectedPoint({ ...selectedPoint, status: newStatus });
      }
      showToast(`${point.pointCode || point.id} status changed to ${newStatus}.`);
    } catch (err: any) {
      setActionError(`Failed to change status for ${point.pointCode || point.id}: ${err.message}`);
    }
  };

  const handleRemoteStopSession = async (point: AdminChargingPoint) => {
    const sid = point.activeSession?.sessionId;
    if (!sid) return;
    setStoppingSessionId(sid);
    setActionError(null);
    try {
      await adminService.stopChargingSession(sid);
      showToast(`Session #${sid} stopped on ${point.pointCode || point.id}.`);
      setIsDetailModalOpen(false);
      await loadData();
    } catch (err: any) {
      setActionError(err?.message || `Failed to stop session #${sid}.`);
    } finally {
      setStoppingSessionId(null);
    }
  };

  const handleSaveTariffRate = async (tariff: AdminTariffPlan) => {
    const nextRate = Number(tariffRatesDraft[tariff.id]);
    if (!Number.isFinite(nextRate) || nextRate <= 0) {
      setActionError('Tariff rate per kWh must be a positive number.');
      return;
    }
    setSavingTariffId(tariff.id);
    setActionError(null);
    try {
      const updated = await adminService.updateTariff(tariff.id, {
        ratePerKWhINR: nextRate,
        standardRateINR: nextRate,
      });
      setTariffs((prev) => prev.map((t) => (t.id === tariff.id ? { ...t, ...updated, ratePerKWhINR: nextRate } : t)));
      showToast(`Tariff ${tariff.name || tariff.zoneCode} updated to ₹${nextRate}/kWh.`);
    } catch (err: any) {
      setActionError(err?.message || 'Failed to update tariff rate.');
    } finally {
      setSavingTariffId(null);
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

  const zoneOptions = useMemo(() => {
    const dynamic = zones.map((z) => ({
      code: z.code,
      label: `${z.code} · ${z.city || z.name}`,
    }));
    return [{ code: 'ALL', label: 'All Zones' }, ...dynamic];
  }, [zones]);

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
      {actionError && (
        <div className="pg-admin-charging-point-modal-error" role="alert">
          ⚠️ {actionError}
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
            Manage operational hardware, online/offline status, tariffs, diagnostic checks, and field availability
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="pg-admin-cp-toggle-pill"
            style={{ padding: '9px 16px', fontSize: '13px', fontWeight: 600 }}
            onClick={() => setIsTariffModalOpen(true)}
          >
            <span>₹</span>
            <span>Manage Tariffs ({tariffs.length})</span>
          </button>
          <button
            type="button"
            className="pg-admin-charging-points-add-btn"
            onClick={handleOpenAddModal}
          >
            <span className="pg-admin-charging-points-add-icon">⚡</span>
            <span>Add Charging Point</span>
          </button>
        </div>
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
                      <div style={{ fontWeight: 700, color: '#0f172a' }}>
                        {selectedPoint.lastPingTime || 'Awaiting telemetry'}
                      </div>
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

            {editError && (
              <div className="pg-admin-charging-point-modal-error" role="alert">
                {editError}
              </div>
            )}

            <form className="pg-admin-charging-point-modal-form" onSubmit={handleSaveEdit}>
              <div className="pg-admin-charging-point-modal-field pg-admin-charging-point-modal-field--full">
                <label className="pg-admin-charging-point-modal-label">Display / Station Label</label>
                <input
                  type="text"
                  className="pg-admin-charging-point-modal-input"
                  value={editForm.displayName}
                  onChange={(e) => setEditForm({ ...editForm, displayName: e.target.value })}
                  placeholder="Optional display name"
                />
              </div>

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
                  {zones.map((z) => (
                    <option key={z.id} value={z.code}>
                      {z.code} · {z.city || z.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pg-admin-charging-point-modal-field">
                <label className="pg-admin-charging-point-modal-label">Station</label>
                <select
                  className="pg-admin-charging-point-modal-select"
                  value={formData.stationId}
                  onChange={(e) => {
                    const st = stations.find((s) => String(s.id) === e.target.value);
                    setFormData({
                      ...formData,
                      stationId: e.target.value,
                      displayName: st?.name || formData.displayName,
                    });
                  }}
                >
                  <option value="">Select Station (by Zone)</option>
                  {stationsForModalZone.map((st) => (
                    <option key={st.id} value={String(st.id)}>
                      {st.name} {st.city ? `(${st.city})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pg-admin-charging-point-modal-field">
                <label className="pg-admin-charging-point-modal-label">Display Label (Optional)</label>
                <input
                  type="text"
                  className="pg-admin-charging-point-modal-input"
                  placeholder="e.g., Bay 1 - Fast CCS2"
                  value={formData.displayName}
                  onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                />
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
                <span className="pg-admin-cp-detail-val">
                  {selectedPoint.lastPingTime || 'Awaiting telemetry'}
                </span>
              </div>
              <div className="pg-admin-cp-detail-item">
                <span className="pg-admin-cp-detail-label">City</span>
                <span className="pg-admin-cp-detail-val">{selectedPoint.city || '—'}</span>
              </div>

              {selectedPoint.status === 'Charging' && selectedPoint.activeSession && (
                <div className="pg-admin-cp-detail-session-box">
                  <h4>Active Charging Session (#{selectedPoint.activeSession.sessionId})</h4>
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
                  <div style={{ marginTop: '12px' }}>
                    <button
                      type="button"
                      className="pg-admin-cp-toggle-pill pg-admin-cp-toggle-pill--offline"
                      disabled={stoppingSessionId === selectedPoint.activeSession.sessionId}
                      onClick={() => handleRemoteStopSession(selectedPoint)}
                    >
                      {stoppingSessionId === selectedPoint.activeSession.sessionId
                        ? 'Stopping Session...'
                        : 'Stop Active Session'}
                    </button>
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

      {/* TARIFF QUICK CONFIGURATION MODAL */}
      {isTariffModalOpen && (
        <div className="pg-admin-charging-point-modal-overlay">
          <div className="pg-admin-charging-point-modal pg-admin-charging-point-modal--detail" role="dialog" aria-modal="true">
            <div className="pg-admin-charging-point-modal-header">
              <div>
                <h2 className="pg-admin-charging-point-modal-title">Charging Tariff Rates</h2>
                <p className="pg-admin-cp-detail-sub">Live pricing rules from backend tariff API</p>
              </div>
              <button
                type="button"
                className="pg-admin-charging-point-modal-close"
                onClick={() => setIsTariffModalOpen(false)}
              >
                ✕
              </button>
            </div>

            <div style={{ padding: '16px 24px 24px', display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '60vh', overflowY: 'auto' }}>
              {tariffs.length === 0 ? (
                <p style={{ color: '#64748b', margin: 0 }}>No tariff plans configured yet.</p>
              ) : (
                tariffs.map((t) => (
                  <div
                    key={t.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      padding: '12px 14px',
                      border: '1px solid #e2e8f0',
                      borderRadius: '10px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '14px' }}>
                        {t.name || `${t.zoneCode} ${t.vehicleType || 'EV'} Tariff`}
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>
                        Scope: {t.zoneCode} · Vehicle: {t.vehicleType || 'All'} · GST: {t.taxGstPercent ?? 18}%
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <input
                        type="number"
                        min={1}
                        step="0.5"
                        className="pg-admin-charging-point-modal-input"
                        style={{ width: '90px', padding: '6px 10px' }}
                        value={tariffRatesDraft[t.id] ?? ''}
                        onChange={(e) =>
                          setTariffRatesDraft((prev) => ({ ...prev, [t.id]: e.target.value }))
                        }
                      />
                      <span style={{ fontSize: '12px', color: '#64748b' }}>₹/kWh</span>
                      <button
                        type="button"
                        className="pg-admin-charging-points-add-btn"
                        style={{ padding: '7px 14px', fontSize: '12px' }}
                        disabled={savingTariffId === t.id}
                        onClick={() => handleSaveTariffRate(t)}
                      >
                        {savingTariffId === t.id ? 'Saving...' : 'Save'}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminChargingPoints;
