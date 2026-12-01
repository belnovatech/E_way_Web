import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminService } from '../../services/adminService';
import { AdminDashboardOverview, AdminZone, AdminChargingPoint } from '../../types/admin';
import './AdminDashboard.css';

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<AdminDashboardOverview | null>(null);
  const [zones, setZones] = useState<AdminZone[]>([]);
  const [chargingPoints, setChargingPoints] = useState<AdminChargingPoint[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [currentTime, setCurrentTime] = useState<string>('');
  const [activeTooltipMonth, setActiveTooltipMonth] = useState<string>('');

  const loadData = async () => {
    setIsRefreshing(true);
    try {
      const [overview, zonesList, pointsList] = await Promise.all([
        adminService.getDashboardOverview(),
        adminService.getZones(),
        adminService.getChargingPoints(),
      ]);
      setData(overview);
      setZones(zonesList);
      setChargingPoints(pointsList);
      if (overview?.revenueTrend && overview.revenueTrend.length > 0) {
        setActiveTooltipMonth(overview.revenueTrend[overview.revenueTrend.length - 1].month);
      }
    } catch (err) {
      console.error('Failed to load admin overview', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }) +
          ' at ' +
          now.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
          }).toLowerCase()
      );
    };
    updateTime();
    const timer = setInterval(updateTime, 10000);
    return () => clearInterval(timer);
  }, []);

  // Live Chargers from backend
  const liveChargers = chargingPoints.slice(0, 12).map((c) => ({
    id: c.pointCode || c.id,
    status: c.status,
    power: `${c.powerKw || 120} kW · ${c.connectorType || 'CCS2'}`,
    driver: c.activeSession ? 'Active EV Driver' : undefined,
    sessionInfo: c.activeSession ? `${c.activeSession.energyDeliveredKWh || 0} kWh · Active` : undefined,
    note: c.status === 'Maintenance' ? 'Under maintenance' : undefined,
  }));

  // Zone Performance Bar Heights from backend
  const zonePerformances = zones.map((z, idx) => {
    const total = z.totalChargers || 10;
    const busy = (z.chargingCount || 0) + (z.reservedCount || 0);
    const percent = Math.min(100, Math.round((busy / total) * 100));
    const colors = ['#a3e635', '#06b6d4', '#a3e635', '#cbd5e1'];
    return {
      code: z.code,
      percent: percent || (idx === 0 ? 65 : 45),
      color: colors[idx % colors.length],
    };
  });

  // Zone Overview Table Data from backend
  const zoneTableRows = zones.map((z) => ({
    code: z.code,
    name: z.name,
    city: z.city,
    avail: z.availableChargers ?? Math.max(0, (z.totalChargers || 10) - (z.chargingCount || 0) - (z.reservedCount || 0)),
    charging: z.chargingCount || 0,
    res: z.reservedCount || 0,
    maint: z.maintenanceCount || 0,
    rev: `₹${(z.todayRevenueINR || 0).toLocaleString('en-IN')}`,
    status: z.status || 'Active',
  }));

  return (
    <div className="pg-admin-dashboard">
      {/* 1. ADMIN HEADER / LIVE INDICATOR */}
      <div className="pg-admin-dashboard__header">
        <div className="pg-admin-dashboard__header-left">
          <div className="pg-admin-dashboard__live-status">
            <span className="pg-admin-dashboard__live-dot" />
            <span className="pg-admin-dashboard__live-text">
              LIVE • {currentTime || '30 September 2026 at 3:02 pm'}
            </span>
          </div>
          <h1 className="pg-admin-dashboard__title">EV Operations Command Center</h1>
          <p className="pg-admin-dashboard__subtitle">
            Andhra Pradesh Charging Network · AP-Z01 to AP-Z08
          </p>
        </div>

        <button
          type="button"
          className={`pg-admin-dashboard__refresh-btn ${isRefreshing ? 'pg-admin-dashboard__refresh-btn--loading' : ''}`}
          onClick={loadData}
          disabled={isRefreshing}
          aria-label="Refresh Dashboard Metrics"
        >
          <svg
            className={`pg-admin-dashboard__refresh-icon ${isRefreshing ? 'pg-admin-spin' : ''}`}
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="23 4 23 10 17 10" />
            <polyline points="1 20 1 14 7 14" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
          </svg>
          <span>Refresh</span>
        </button>
      </div>

      {/* 2. TOP 6 KPI CARDS — ONE SINGLE ROW ON DESKTOP */}
      <div className="pg-admin-dashboard__primary-grid">
        {/* Card 1: Zones (Dark Navy Background with Lime Pin) */}
        <div
          className="pg-admin-dash-card pg-admin-dash-card--dark"
          onClick={() => navigate('/admin/zones')}
        >
          <div className="pg-admin-dash-card__top">
            <div className="pg-admin-dash-card__icon-badge pg-admin-dash-card__icon-badge--dark-zone">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
            </div>
          </div>
          <div className="pg-admin-dash-card__number">{data?.totalZones ?? 8}</div>
          <div className="pg-admin-dash-card__label">Zones</div>
          <div className="pg-admin-dash-card__subtext">Andhra Pradesh</div>
        </div>

        {/* Card 2: Charging Points */}
        <div
          className="pg-admin-dash-card"
          onClick={() => navigate('/admin/charging-points')}
        >
          <div className="pg-admin-dash-card__top">
            <div className="pg-admin-dash-card__icon-badge">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
              </svg>
            </div>
          </div>
          <div className="pg-admin-dash-card__number">{data?.totalChargingPoints ?? 80}</div>
          <div className="pg-admin-dash-card__label">Charging Points</div>
          <div className="pg-admin-dash-card__subtext">8 zones × 10 pts</div>
        </div>

        {/* Card 3: Available */}
        <div
          className="pg-admin-dash-card"
          onClick={() => navigate('/admin/charging-points')}
        >
          <div className="pg-admin-dash-card__top">
            <div className="pg-admin-dash-card__icon-badge pg-admin-dash-card__icon-badge--available">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
              </svg>
            </div>
          </div>
          <div className="pg-admin-dash-card__number">{data?.availablePoints ?? 49}</div>
          <div className="pg-admin-dash-card__label">Available</div>
          <div className="pg-admin-dash-card__subtext">61% utilization</div>
        </div>

        {/* Card 4: Charging */}
        <div
          className="pg-admin-dash-card"
          onClick={() => navigate('/admin/charging-sessions')}
        >
          <div className="pg-admin-dash-card__top">
            <div className="pg-admin-dash-card__icon-badge pg-admin-dash-card__icon-badge--charging">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
              </svg>
            </div>
          </div>
          <div className="pg-admin-dash-card__number">{data?.chargingPoints ?? 23}</div>
          <div className="pg-admin-dash-card__label">Charging</div>
          <div className="pg-admin-dash-card__subtext">Active sessions</div>
        </div>

        {/* Card 5: Reserved */}
        <div
          className="pg-admin-dash-card"
          onClick={() => navigate('/admin/reservations')}
        >
          <div className="pg-admin-dash-card__top">
            <div className="pg-admin-dash-card__icon-badge pg-admin-dash-card__icon-badge--reserved">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>
          </div>
          <div className="pg-admin-dash-card__number">{data?.reservedPoints ?? 5}</div>
          <div className="pg-admin-dash-card__label">Reserved</div>
          <div className="pg-admin-dash-card__subtext">Upcoming</div>
        </div>

        {/* Card 6: Maintenance */}
        <div
          className="pg-admin-dash-card"
          onClick={() => navigate('/admin/maintenance')}
        >
          <div className="pg-admin-dash-card__top">
            <div className="pg-admin-dash-card__icon-badge pg-admin-dash-card__icon-badge--maintenance">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>
          </div>
          <div className="pg-admin-dash-card__number">{data?.maintenancePoints ?? 0}</div>
          <div className="pg-admin-dash-card__label">Maintenance</div>
          <div className="pg-admin-dash-card__subtext">Active work tickets</div>
        </div>
      </div>

      {/* 3. SECONDARY FINANCIAL / OPERATIONAL 4 CARDS (ONE ROW ON DESKTOP) */}
      <div className="pg-admin-dashboard__financial-grid">
        {/* Card 1: Today Revenue */}
        <div className="pg-admin-dash-card pg-admin-dash-card--stat">
          <div className="pg-admin-dash-card__number pg-admin-dash-card__number--revenue">
            ₹{data?.todayRevenueINR ? data.todayRevenueINR.toLocaleString('en-IN') : '0'}
          </div>
          <div className="pg-admin-dash-card__label">Today Revenue</div>
          <div className="pg-admin-dash-card__subtext pg-admin-dash-card__subtext--growth">
            +{data?.todayRevenueGrowthPercent ?? 0}% vs yesterday
          </div>
        </div>

        {/* Card 2: Active Sessions */}
        <div className="pg-admin-dash-card pg-admin-dash-card--stat">
          <div className="pg-admin-dash-card__number pg-admin-dash-card__number--sessions">
            {data?.activeSessionsCount ?? 0}
          </div>
          <div className="pg-admin-dash-card__label">Active Sessions</div>
          <div className="pg-admin-dash-card__subtext">
            ₹{data?.activeSessionsLiveValueINR ? data.activeSessionsLiveValueINR.toLocaleString('en-IN') : '0'} running
          </div>
        </div>

        {/* Card 3: Energy Delivered */}
        <div className="pg-admin-dash-card pg-admin-dash-card--stat">
          <div className="pg-admin-dash-card__number">
            {data?.energyDeliveredTodayKWh ?? 0} <span className="pg-admin-dash-card__unit">kWh</span>
          </div>
          <div className="pg-admin-dash-card__label">Energy Delivered</div>
          <div className="pg-admin-dash-card__subtext">Today</div>
        </div>

        {/* Card 4: Monthly Revenue */}
        <div className="pg-admin-dash-card pg-admin-dash-card--stat">
          <div className="pg-admin-dash-card__number">
            ₹{data?.monthlyRevenueINR ? (data.monthlyRevenueINR / 100000).toFixed(2) + 'L' : '0.00L'}
          </div>
          <div className="pg-admin-dash-card__label">Monthly Revenue</div>
          <div className="pg-admin-dash-card__subtext">Current billing cycle</div>
        </div>
      </div>

      {/* 4. REVENUE TREND + VEHICLE CATEGORY */}
      <div className="pg-admin-dashboard__charts-grid">
        {/* Left: Revenue Trend */}
        <div className="pg-admin-chart-box">
          <div className="pg-admin-chart-box__header">
            <div>
              <h3 className="pg-admin-chart-box__title">Revenue Trend</h3>
              <p className="pg-admin-chart-box__subtitle">Last 6 months</p>
            </div>
            <div className="pg-admin-chart-box__growth-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#84cc16" strokeWidth="2.5">
                <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                <polyline points="17 6 23 6 23 12" />
              </svg>
            </div>
          </div>

          <div className="pg-admin-trend-chart">
            {/* Y-Axis scale */}
            <div className="pg-admin-trend-chart__y-axis">
              <span>₹160k</span>
              <span>₹120k</span>
              <span>₹80k</span>
              <span>₹40k</span>
              <span>₹0k</span>
            </div>

            {/* SVG Plot Area */}
            <div className="pg-admin-trend-chart__plot-area">
              <svg
                className="pg-admin-trend-chart__svg"
                viewBox="0 0 600 180"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="pgRevenueGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a3e635" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#a3e635" stopOpacity="0.02" />
                  </linearGradient>
                </defs>

                {/* Horizontal Grid lines */}
                <line x1="0" y1="20" x2="600" y2="20" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4 4" />
                <line x1="0" y1="60" x2="600" y2="60" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4 4" />
                <line x1="0" y1="100" x2="600" y2="100" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4 4" />
                <line x1="0" y1="140" x2="600" y2="140" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4 4" />

                {/* Shaded Area */}
                <polygon
                  points="20,135 120,120 240,95 360,75 480,55 580,35 580,180 20,180"
                  fill="url(#pgRevenueGlow)"
                />

                {/* Upward Lime Trend Line */}
                <polyline
                  points="20,135 120,120 240,95 360,75 480,55 580,35"
                  fill="none"
                  stroke="#a3e635"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Data Points */}
                <circle cx="20" cy="135" r="4" fill="#ffffff" stroke="#a3e635" strokeWidth="2.5" />
                <circle cx="120" cy="120" r="4" fill="#ffffff" stroke="#a3e635" strokeWidth="2.5" />
                <circle cx="240" cy="95" r="5" fill="#a3e635" stroke="#ffffff" strokeWidth="2.5" />
                <circle cx="360" cy="75" r="4" fill="#ffffff" stroke="#a3e635" strokeWidth="2.5" />
                <circle cx="480" cy="55" r="4" fill="#ffffff" stroke="#a3e635" strokeWidth="2.5" />
                <circle cx="580" cy="35" r="4" fill="#ffffff" stroke="#a3e635" strokeWidth="2.5" />

                {/* Sep Guideline */}
                <line x1="240" y1="10" x2="240" y2="180" stroke="#cbd5e1" strokeWidth="1.5" />
              </svg>

              {/* September Tooltip from Screenshot */}
              <div className="pg-admin-trend-chart__tooltip" style={{ left: '38%', top: '48%' }}>
                <span className="pg-admin-trend-chart__tooltip-month">Sep</span>
                <span className="pg-admin-trend-chart__tooltip-rev">
                  Revenue : <strong style={{ color: '#84cc16' }}>₹1,08,700</strong>
                </span>
              </div>

              {/* X-Axis Months */}
              <div className="pg-admin-trend-chart__x-axis">
                <span className={activeTooltipMonth === 'Jul' ? 'active' : ''} onClick={() => setActiveTooltipMonth('Jul')}>Jul</span>
                <span className={activeTooltipMonth === 'Aug' ? 'active' : ''} onClick={() => setActiveTooltipMonth('Aug')}>Aug</span>
                <span className={activeTooltipMonth === 'Sep' ? 'active' : ''} onClick={() => setActiveTooltipMonth('Sep')}>Sep</span>
                <span className={activeTooltipMonth === 'Oct' ? 'active' : ''} onClick={() => setActiveTooltipMonth('Oct')}>Oct</span>
                <span className={activeTooltipMonth === 'Nov' ? 'active' : ''} onClick={() => setActiveTooltipMonth('Nov')}>Nov</span>
                <span className={activeTooltipMonth === 'Dec' ? 'active' : ''} onClick={() => setActiveTooltipMonth('Dec')}>Dec</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Vehicle Category (Pie Chart) */}
        <div className="pg-admin-chart-box">
          <div className="pg-admin-chart-box__header">
            <div>
              <h3 className="pg-admin-chart-box__title">Vehicle Category</h3>
              <p className="pg-admin-chart-box__subtitle">Session distribution from live telemetry</p>
            </div>
          </div>

          <div className="pg-admin-pie-container">
            {data?.vehicleDistribution && data.vehicleDistribution.length > 0 ? (
              <>
                <svg className="pg-admin-pie-svg" viewBox="0 0 200 200">
                  <path d="M 100 100 L 100 10 A 90 90 0 1 1 23 150 Z" fill="#00c8ff" />
                  <path d="M 100 100 L 23 150 A 90 90 0 0 1 15 80 Z" fill="#a3e635" />
                  <path d="M 100 100 L 15 80 A 90 90 0 0 1 100 10 Z" fill="#ff9800" />
                  <circle cx="100" cy="100" r="2" fill="#ffffff" />
                </svg>

                <div className="pg-admin-pie-legend">
                  {data.vehicleDistribution.map((v, i) => {
                    const colors = ['#00c8ff', '#a3e635', '#ff9800', '#cbd5e1'];
                    return (
                      <div key={v.category} className="pg-admin-pie-legend__row">
                        <div className="pg-admin-pie-legend__left">
                          <span className="pg-admin-pie-legend__dot" style={{ backgroundColor: colors[i % colors.length] }} />
                          <span className="pg-admin-pie-legend__name">{v.category}</span>
                        </div>
                        <span className="pg-admin-pie-legend__val">{v.count} sessions ({v.percentage}%)</span>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '48px 16px', color: '#94a3b8', fontSize: '0.85rem' }}>
                No vehicle distribution records available yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 5. ZONE PERFORMANCE BAR CHART */}
      <div className="pg-admin-zone-perf-card">
        <div className="pg-admin-zone-perf-card__header">
          <div>
            <h3 className="pg-admin-zone-perf-card__title">Zone Performance</h3>
            <p className="pg-admin-zone-perf-card__subtitle">Utilization across all zones</p>
          </div>
          <button
            type="button"
            className="pg-admin-zone-perf-card__link"
            onClick={() => navigate('/admin/zones')}
          >
            Manage Zones &gt;
          </button>
        </div>

        <div className="pg-admin-zone-bar-chart">
          {/* Y-Axis */}
          <div className="pg-admin-zone-bar-chart__y-axis">
            <span>80%</span>
            <span>60%</span>
            <span>40%</span>
            <span>20%</span>
            <span>0%</span>
          </div>

          {/* Bar Columns */}
          <div className="pg-admin-zone-bar-chart__bars">
            {zonePerformances.length > 0 ? (
              zonePerformances.map((z) => (
                <div key={z.code} className="pg-admin-zone-bar-col">
                  <div className="pg-admin-zone-bar-col__track">
                    <div
                      className="pg-admin-zone-bar-col__fill"
                      style={{
                        height: `${z.percent}%`,
                        backgroundColor: z.color,
                      }}
                    />
                  </div>
                  <span className="pg-admin-zone-bar-col__label">{z.code}</span>
                </div>
              ))
            ) : (
              <div style={{ padding: '24px', color: '#94a3b8', fontSize: '0.85rem' }}>
                No zone performance telemetry available.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 6. LIVE CHARGER STATUS (FIRST 12 CHARGERS) */}
      <div className="pg-admin-chargers-section">
        <div className="pg-admin-chargers-section__header">
          <div>
            <h3 className="pg-admin-chargers-section__title">Live Charger Status</h3>
            <p className="pg-admin-chargers-section__subtitle">
              Real-time monitoring · First 12 chargers shown
            </p>
          </div>
          <button
            type="button"
            className="pg-admin-chargers-section__link"
            onClick={() => navigate('/admin/charging-points')}
          >
            View All {chargingPoints.length} &gt;
          </button>
        </div>

        {/* 4-column desktop grid */}
        <div className="pg-admin-chargers-grid">
          {liveChargers.length > 0 ? (
            liveChargers.map((c) => {
              let statusClass = 'available';
              if (c.status === 'Charging') statusClass = 'charging';
              if (c.status === 'Reserved') statusClass = 'reserved';
              if (c.status === 'Maintenance') statusClass = 'maintenance';

              return (
                <div
                  key={c.id}
                  className={`pg-admin-charger-box pg-admin-charger-box--${statusClass}`}
                  onClick={() => navigate('/admin/charging-points')}
                >
                  <div className="pg-admin-charger-box__top">
                    <span className="pg-admin-charger-box__code">{c.id}</span>
                    <span className={`pg-admin-charger-box__badge pg-admin-charger-box__badge--${statusClass}`}>
                      ● {c.status}
                    </span>
                  </div>

                  <div className="pg-admin-charger-box__power">{c.power}</div>

                  {c.driver && (
                    <div className="pg-admin-charger-box__driver-info">
                      <div className="pg-admin-charger-box__driver-name">{c.driver}</div>
                      <div className="pg-admin-charger-box__session-info">{c.sessionInfo}</div>
                    </div>
                  )}

                  {c.note && (
                    <div className={`pg-admin-charger-box__note pg-admin-charger-box__note--${statusClass}`}>
                      {c.note}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div style={{ gridColumn: '1 / -1', padding: '32px 16px', textAlign: 'center', color: '#94a3b8' }}>
              No charging points found on active network.
            </div>
          )}
        </div>
      </div>

      {/* 7. ZONE OVERVIEW TABLE (SCREENSHOT 5) */}
      <div className="pg-admin-zone-overview-card">
        <div className="pg-admin-zone-overview-card__header">
          <h3 className="pg-admin-zone-overview-card__title">Zone Overview</h3>
          <button
            type="button"
            className="pg-admin-zone-overview-card__link"
            onClick={() => navigate('/admin/zones')}
          >
            View all zones &rarr;
          </button>
        </div>

        <div className="pg-admin-zone-table-wrap">
          <table className="pg-admin-zone-table">
            <thead>
              <tr>
                <th>ZONE</th>
                <th>CITY</th>
                <th>AVAILABLE</th>
                <th>CHARGING</th>
                <th>RESERVED</th>
                <th>MAINT.</th>
                <th>REVENUE</th>
                <th>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {zoneTableRows.length > 0 ? (
                zoneTableRows.map((row) => (
                  <tr key={row.code}>
                    <td>
                      <div className="pg-admin-zone-cell">
                        <span className="pg-admin-zone-cell__code">{row.code}</span>
                        <span className="pg-admin-zone-cell__name">{row.name}</span>
                      </div>
                    </td>
                    <td>{row.city}</td>
                    <td>
                      <span className="pg-admin-num-pill pg-admin-num-pill--green">{row.avail}</span>
                    </td>
                    <td>
                      <span className="pg-admin-num-pill pg-admin-num-pill--blue">{row.charging}</span>
                    </td>
                    <td>
                      <span className="pg-admin-num-pill pg-admin-num-pill--orange">{row.res}</span>
                    </td>
                    <td>
                      <span className="pg-admin-num-pill pg-admin-num-pill--orange">{row.maint}</span>
                    </td>
                    <td className="pg-admin-zone-rev-cell">{row.rev}</td>
                    <td>
                      <span className="pg-admin-status-pill pg-admin-status-pill--active">
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '28px', color: '#94a3b8' }}>
                    No operational zones found on the network.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
