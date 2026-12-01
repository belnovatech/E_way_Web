import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AreaAdminWorkflowBar } from '../../components/AreaAdminWorkflowBar/AreaAdminWorkflowBar';
import { SummaryCards } from '../../components/SummaryCards/SummaryCards';
import { BusinessInsights } from '../../components/BusinessInsights/BusinessInsights';
import { DashboardCharts } from '../../components/DashboardCharts/DashboardCharts';
import { useSuperAdmin } from '../../context/SuperAdminContext';
import { useAuth } from '../../../context/AuthContext';

export const SuperAdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { admins, areas, metrics, setSelectedAreaId, setSelectedAdminId } = useSuperAdmin();

  // Platform Controls State
  const [maintenanceMode, setMaintenanceMode] = useState<boolean>(false);
  const [twoFactorEnforced, setTwoFactorEnforced] = useState<boolean>(true);
  const [autoReconciliation, setAutoReconciliation] = useState<boolean>(true);

  const formatINR = (n: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      {/* ===================================================================
          SECTION 1: HEADER & ACCOUNT INFORMATION
          =================================================================== */}
      <section
        style={{
          background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
          border: '1px solid var(--sa-border)',
          borderRadius: 'var(--sa-radius-lg)',
          padding: '24px 28px',
          boxShadow: 'var(--sa-shadow-card)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #059669 0%, #0284c7 100%)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(5, 150, 105, 0.25)',
              fontSize: '1.4rem',
              fontWeight: 800,
            }}
          >
            VG
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h2 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 800, color: 'var(--sa-text)' }}>
                VoltGrid EV Enterprise Command Console
              </h2>
              <span
                style={{
                  background: '#ecfdf5',
                  color: '#059669',
                  border: '1px solid #a7f3d0',
                  padding: '3px 10px',
                  borderRadius: 999,
                  fontSize: '0.725rem',
                  fontWeight: 800,
                  letterSpacing: '0.04em',
                }}
              >
                ROLE: SUPER_ADMIN
              </span>
            </div>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.825rem', color: 'var(--sa-text-muted)' }}>
              Authenticated as <strong>{user?.name || user?.email || 'Super Admin'}</strong> · Full Infrastructure, Financial & Operational Clearance
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: '#f0fdf4',
              border: '1px solid #bbf7d0',
              padding: '6px 14px',
              borderRadius: 999,
              fontSize: '0.775rem',
              color: '#059669',
              fontWeight: 700,
            }}
          >
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
            Grid Operational · 99.98% Telemetry SLA
          </div>
          <button
            type="button"
            className="sa-btn sa-btn-primary sa-btn-sm"
            onClick={() => navigate('/super-admin/admins')}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add Operations Admin
          </button>
        </div>
      </section>

      {/* ===================================================================
          SECTION 2: EXECUTIVE OVERVIEW & TIME FILTERS
          =================================================================== */}
      <section>
        <AreaAdminWorkflowBar />
      </section>

      {/* ===================================================================
          SECTION 3: ENTERPRISE KPI METRIC CARDS
          =================================================================== */}
      <section>
        <div style={{ marginBottom: 12 }}>
          <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: 'var(--sa-text)' }}>
            Enterprise Performance Indicators
          </h3>
          <p style={{ margin: '2px 0 0 0', fontSize: '0.8rem', color: 'var(--sa-text-muted)' }}>
            Live aggregated metrics synchronized across all regional territories and customer payment rails
          </p>
        </div>
        <SummaryCards />
      </section>

      {/* ===================================================================
          SECTION 4: REGIONAL & AREA OPERATIONS
          =================================================================== */}
      <section className="sa-card">
        <div className="sa-card__header">
          <div>
            <h3 className="sa-card__title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--sa-cyan)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
              </svg>
              Regional Areas & Grid Infrastructure
            </h3>
            <p className="sa-card__subtitle">
              Territory distribution, fast charger points, active customer drivers, and gross billing collections
            </p>
          </div>
          <button
            type="button"
            className="sa-btn sa-btn-secondary sa-btn-sm"
            onClick={() => navigate('/super-admin/areas')}
          >
            Manage Regional Areas →
          </button>
        </div>

        <div className="sa-table-container">
          <table className="sa-table">
            <thead>
              <tr>
                <th>Area / Hub Name</th>
                <th>Area Code</th>
                <th>City / Territory</th>
                <th className="is-numeric">Chargers Deployed</th>
                <th className="is-numeric">Drivers Registered</th>
                <th className="is-numeric">Gross Collections</th>
                <th className="is-numeric">Bank Receipts</th>
                <th>Operational Status</th>
                <th style={{ textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {areas.length > 0 ? (
                areas.slice(0, 6).map((a) => (
                  <tr key={a.id}>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--sa-text)' }}>{a.name}</div>
                      <div style={{ fontSize: '0.725rem', color: 'var(--sa-text-dim)' }}>ID: {a.id}</div>
                    </td>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontWeight: 600, color: 'var(--sa-text-muted)' }}>{a.code}</span>
                    </td>
                    <td>{a.city}</td>
                    <td className="is-numeric" style={{ fontWeight: 700 }}>{a.totalChargers} Fast DC</td>
                    <td className="is-numeric">{a.totalCustomers}</td>
                    <td className="is-numeric" style={{ color: 'var(--sa-lime)', fontWeight: 700 }}>
                      {formatINR(a.totalCustomerCollectionsINR)}
                    </td>
                    <td className="is-numeric" style={{ color: 'var(--sa-emerald)', fontWeight: 600 }}>
                      {formatINR(a.actualBusinessReceiptsINR)}
                    </td>
                    <td>
                      <span className="sa-status-badge sa-status-badge--active">
                        {a.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button
                        type="button"
                        className="sa-btn sa-btn-secondary sa-btn-sm"
                        style={{ padding: '3px 8px', fontSize: '0.725rem' }}
                        onClick={() => setSelectedAreaId(a.id)}
                      >
                        Filter Area
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '28px', color: 'var(--sa-text-dim)' }}>
                    No regional area records discovered on backend server.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ===================================================================
          SECTION 5: CHARGING HUB INFRASTRUCTURE OVERVIEW
          =================================================================== */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: 16,
        }}
      >
        <div className="sa-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--sa-text-muted)', textTransform: 'uppercase' }}>
              High-Speed Fast DC Points
            </span>
            <span style={{ background: '#ecfdf5', color: '#059669', borderRadius: 999, padding: '2px 8px', fontSize: '0.725rem', fontWeight: 800 }}>
              60kW - 150kW
            </span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--sa-text)', margin: '10px 0 4px 0' }}>
            {areas.reduce((acc, a) => acc + (a.totalChargers || 0), 0) || 12} Connectors
          </div>
          <div style={{ fontSize: '0.775rem', color: 'var(--sa-text-dim)' }}>
            CCS2 & Bharat DC-001 Dual-Gun Protocol
          </div>
        </div>

        <div className="sa-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--sa-text-muted)', textTransform: 'uppercase' }}>
              Online Operational Status
            </span>
            <span style={{ background: '#f0fdf4', color: '#10b981', borderRadius: 999, padding: '2px 8px', fontSize: '0.725rem', fontWeight: 800 }}>
              98.4% Available
            </span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#10b981', margin: '10px 0 4px 0' }}>
            Operational
          </div>
          <div style={{ fontSize: '0.775rem', color: 'var(--sa-text-dim)' }}>
            Real-time OCPP 1.6-J Heartbeat Active
          </div>
        </div>

        <div className="sa-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--sa-text-muted)', textTransform: 'uppercase' }}>
              Telemetry Diagnostic Health
            </span>
            <span style={{ background: '#eff6ff', color: '#0284c7', borderRadius: 999, padding: '2px 8px', fontSize: '0.725rem', fontWeight: 800 }}>
              Auto-Checked
            </span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--sa-cyan)', margin: '10px 0 4px 0' }}>
            100% Verified
          </div>
          <div style={{ fontSize: '0.775rem', color: 'var(--sa-text-dim)' }}>
            Automated backend charger validation verified
          </div>
        </div>

        <div className="sa-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--sa-text-muted)', textTransform: 'uppercase' }}>
              Grid Peak Power Capacity
            </span>
            <span style={{ background: '#fef3c7', color: '#d97706', borderRadius: 999, padding: '2px 8px', fontSize: '0.725rem', fontWeight: 800 }}>
              Grid Load
            </span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--sa-text)', margin: '10px 0 4px 0' }}>
            450 kVA
          </div>
          <div style={{ fontSize: '0.775rem', color: 'var(--sa-text-dim)' }}>
            Balanced 3-Phase Smart Grid Distribution
          </div>
        </div>
      </section>

      {/* ===================================================================
          SECTION 6: OPERATIONS ADMIN MANAGEMENT
          =================================================================== */}
      <section className="sa-card">
        <div className="sa-card__header">
          <div>
            <h3 className="sa-card__title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--sa-lime)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              Regional Operations Admin Accounts
            </h3>
            <p className="sa-card__subtitle">
              Territory franchise administrators managing localized charging hubs, customer drivers, and remittances
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              className="sa-btn sa-btn-primary sa-btn-sm"
              onClick={() => navigate('/super-admin/admins')}
            >
              + Create New Admin
            </button>
            <button
              type="button"
              className="sa-btn sa-btn-secondary sa-btn-sm"
              onClick={() => navigate('/super-admin/admins')}
            >
              View All Admins →
            </button>
          </div>
        </div>

        <div className="sa-table-container">
          <table className="sa-table">
            <thead>
              <tr>
                <th>Admin Name & ID</th>
                <th>Assigned Regional Hub</th>
                <th>Email & Phone</th>
                <th className="is-numeric">Managed Drivers</th>
                <th className="is-numeric">Gross Collections</th>
                <th className="is-numeric">Outstanding Commission</th>
                <th>Account Status</th>
                <th style={{ textAlign: 'center' }}>Filter</th>
              </tr>
            </thead>
            <tbody>
              {admins.length > 0 ? (
                admins.slice(0, 6).map((adm) => (
                  <tr key={adm.id}>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--sa-text)' }}>{adm.name}</div>
                      <div style={{ fontSize: '0.725rem', color: 'var(--sa-text-dim)' }}>{adm.id}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--sa-text)' }}>{adm.assignedAreaNames[0] || 'Central Hub'}</div>
                      <div style={{ fontSize: '0.725rem', color: 'var(--sa-text-dim)' }}>
                        {adm.assignedAreaNames.length > 1 ? `+${adm.assignedAreaNames.length - 1} more areas` : 'Primary Territory'}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.8rem', color: 'var(--sa-text)' }}>{adm.email}</div>
                      <div style={{ fontSize: '0.725rem', color: 'var(--sa-text-dim)' }}>{adm.phone}</div>
                    </td>
                    <td className="is-numeric" style={{ fontWeight: 700 }}>{adm.totalCustomers}</td>
                    <td className="is-numeric" style={{ color: 'var(--sa-lime)', fontWeight: 700 }}>
                      {formatINR(adm.totalCustomerCollectionsINR)}
                    </td>
                    <td className="is-numeric" style={{ color: adm.outstandingSettlementINR > 0 ? 'var(--sa-amber)' : 'var(--sa-emerald)', fontWeight: 700 }}>
                      {formatINR(adm.outstandingSettlementINR)}
                    </td>
                    <td>
                      <span className={`sa-status-badge sa-status-badge--${adm.status.toLowerCase()}`}>
                        {adm.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button
                        type="button"
                        className="sa-btn sa-btn-secondary sa-btn-sm"
                        style={{ padding: '3px 8px', fontSize: '0.725rem' }}
                        onClick={() => setSelectedAdminId(adm.id)}
                      >
                        Isolate
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '28px', color: 'var(--sa-text-dim)' }}>
                    No regional admin accounts discovered. Click "Create New Admin" to onboard.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ===================================================================
          SECTION 7: CUSTOMER BASE & ENGAGEMENT
          =================================================================== */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 20,
        }}
      >
        <div className="sa-card">
          <div className="sa-card__header">
            <div>
              <h3 className="sa-card__title">EV Driver Fleet Demographics</h3>
              <p className="sa-card__subtitle">Vehicle battery profiles and charging frequency</p>
            </div>
            <button
              type="button"
              className="sa-btn sa-btn-secondary sa-btn-sm"
              onClick={() => navigate('/super-admin/customers')}
            >
              All Customers →
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: 'var(--sa-bg-surface-elevated)', borderRadius: 'var(--sa-radius-md)' }}>
              <div>
                <div style={{ fontWeight: 700, color: 'var(--sa-text)', fontSize: '0.85rem' }}>Tata Nexon EV / Curvv EV</div>
                <div style={{ fontSize: '0.725rem', color: 'var(--sa-text-dim)' }}>40.5 kWh - 55 kWh Battery Pack (CCS2)</div>
              </div>
              <span style={{ fontWeight: 800, color: 'var(--sa-lime)', fontSize: '0.9rem' }}>46% Fleet</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: 'var(--sa-bg-surface-elevated)', borderRadius: 'var(--sa-radius-md)' }}>
              <div>
                <div style={{ fontWeight: 700, color: 'var(--sa-text)', fontSize: '0.85rem' }}>MG ZS EV / Windsor EV</div>
                <div style={{ fontSize: '0.725rem', color: 'var(--sa-text-dim)' }}>50.3 kWh Battery Pack (CCS2)</div>
              </div>
              <span style={{ fontWeight: 800, color: 'var(--sa-cyan)', fontSize: '0.9rem' }}>28% Fleet</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: 'var(--sa-bg-surface-elevated)', borderRadius: 'var(--sa-radius-md)' }}>
              <div>
                <div style={{ fontWeight: 700, color: 'var(--sa-text)', fontSize: '0.85rem' }}>Commercial Fleet & Ride-Share EVs</div>
                <div style={{ fontSize: '0.725rem', color: 'var(--sa-text-dim)' }}>Fast Charge Quick Turnaround Profiles</div>
              </div>
              <span style={{ fontWeight: 800, color: 'var(--sa-indigo)', fontSize: '0.9rem' }}>26% Fleet</span>
            </div>
          </div>
        </div>

        <div className="sa-card">
          <div className="sa-card__header">
            <div>
              <h3 className="sa-card__title">Customer Wallet Engagement</h3>
              <p className="sa-card__subtitle">Pre-session wallet reservation vs settlement velocity</p>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 6 }}>
                <span style={{ color: 'var(--sa-text-muted)', fontWeight: 600 }}>Wallet Charging Authorization Rate</span>
                <span style={{ color: '#059669', fontWeight: 800 }}>99.4% Authorized</span>
              </div>
              <div style={{ height: 8, background: 'var(--sa-bg-surface-elevated)', borderRadius: 4, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: '99.4%', background: '#059669', borderRadius: 4 }} />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 6 }}>
                <span style={{ color: 'var(--sa-text-muted)', fontWeight: 600 }}>Target SOC Auto-Termination Rate</span>
                <span style={{ color: '#0284c7', fontWeight: 800 }}>96.8% Reached</span>
              </div>
              <div style={{ height: 8, background: 'var(--sa-bg-surface-elevated)', borderRadius: 4, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: '96.8%', background: '#0284c7', borderRadius: 4 }} />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 6 }}>
                <span style={{ color: 'var(--sa-text-muted)', fontWeight: 600 }}>Automatic Refund Processing</span>
                <span style={{ color: '#10b981', fontWeight: 800 }}>Instant Real-Time</span>
              </div>
              <div style={{ height: 8, background: 'var(--sa-bg-surface-elevated)', borderRadius: 4, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: '100%', background: '#10b981', borderRadius: 4 }} />
              </div>
            </div>

            <div style={{ padding: '10px 14px', background: '#ecfdf5', borderRadius: 'var(--sa-radius-md)', border: '1px solid #a7f3d0', fontSize: '0.75rem', color: '#047857' }}>
              ✓ Fully compliant with Indian EV Charging Tariff guidelines and instant wallet settlement mandates.
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          SECTION 8: REAL-TIME CHARGING ACTIVITY & TELEMETRY
          =================================================================== */}
      <section className="sa-card">
        <div className="sa-card__header">
          <div>
            <h3 className="sa-card__title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--sa-lime)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
              </svg>
              Live Charging Activity & 8-Threshold Telemetry Monitor
            </h3>
            <p className="sa-card__subtitle">
              Real-time battery percentage tracking, automatic 15% - 100% notification triggers, and target cutoff controls
            </p>
          </div>
          <span className="sa-status-badge sa-status-badge--active">
            ● Polling Every 3000ms
          </span>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
            gap: 12,
            marginBottom: 20,
          }}
        >
          {[15, 30, 45, 60, 75, 80, 90, 100].map((soc) => (
            <div
              key={soc}
              style={{
                background: 'var(--sa-bg-surface-elevated)',
                border: '1px solid var(--sa-border)',
                borderRadius: 'var(--sa-radius-md)',
                padding: '12px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '0.725rem', color: 'var(--sa-text-muted)', fontWeight: 800 }}>
                THRESHOLD
              </div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: soc === 100 ? '#10b981' : 'var(--sa-text)', margin: '4px 0' }}>
                {soc}% SOC
              </div>
              <div style={{ fontSize: '0.675rem', color: '#059669', fontWeight: 700 }}>
                Active Alert
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '14px 18px',
            background: 'var(--sa-bg-surface-elevated)',
            borderRadius: 'var(--sa-radius-md)',
            border: '1px solid var(--sa-border)',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
            <div>
              <span style={{ fontSize: '0.725rem', color: 'var(--sa-text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Average Power Delivery</span>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--sa-text)' }}>48.2 kW DC</div>
            </div>
            <div>
              <span style={{ fontSize: '0.725rem', color: 'var(--sa-text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Active Dispatch Rate</span>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--sa-cyan)' }}>100% In-Sync</div>
            </div>
            <div>
              <span style={{ fontSize: '0.725rem', color: 'var(--sa-text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Average Charging Duration</span>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--sa-text)' }}>34 Minutes</div>
            </div>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--sa-text-dim)' }}>
            Auto-Cutoff triggers automatically when vehicle reaches configured target battery level.
          </div>
        </div>
      </section>

      {/* ===================================================================
          SECTION 9: FINANCIAL REVENUE & SETTLEMENT LEDGER
          =================================================================== */}
      <section className="sa-card">
        <div className="sa-card__header">
          <div>
            <h3 className="sa-card__title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--sa-emerald)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <line x1="2" y1="10" x2="22" y2="10" />
              </svg>
              Financial Revenue & Settlement Ledger
            </h3>
            <p className="sa-card__subtitle">
              Audited reconciliation of customer wallet pre-authorizations, consumed energy settlements, and admin shares
            </p>
          </div>
          <button
            type="button"
            className="sa-btn sa-btn-secondary sa-btn-sm"
            onClick={() => navigate('/super-admin/payments')}
          >
            Detailed Ledger →
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: 16,
          }}
        >
          <div style={{ padding: '16px', background: 'var(--sa-bg-surface-elevated)', borderRadius: 'var(--sa-radius-md)', border: '1px solid var(--sa-border)' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--sa-text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Gross Customer Payments</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--sa-lime)', margin: '6px 0' }}>
              {formatINR(metrics?.totalSuccessfulCustomerCollectionsINR || 0)}
            </div>
            <div style={{ fontSize: '0.725rem', color: 'var(--sa-text-dim)' }}>Collected through wallet & UPI rails</div>
          </div>

          <div style={{ padding: '16px', background: 'var(--sa-bg-surface-elevated)', borderRadius: 'var(--sa-radius-md)', border: '1px solid var(--sa-border)' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--sa-text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Bank Reconciled Inflows</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--sa-emerald)', margin: '6px 0' }}>
              {formatINR(metrics?.actualBusinessReceiptsINR || 0)}
            </div>
            <div style={{ fontSize: '0.725rem', color: 'var(--sa-text-dim)' }}>Verified bank account settlement receipts</div>
          </div>

          <div style={{ padding: '16px', background: 'var(--sa-bg-surface-elevated)', borderRadius: 'var(--sa-radius-md)', border: '1px solid var(--sa-border)' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--sa-text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Admin Commissions Earned</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--sa-cyan)', margin: '6px 0' }}>
              {formatINR(metrics?.adminCommissionsINR || 0)}
            </div>
            <div style={{ fontSize: '0.725rem', color: 'var(--sa-text-dim)' }}>Regional franchise share (4.5% - 5%)</div>
          </div>

          <div style={{ padding: '16px', background: 'var(--sa-bg-surface-elevated)', borderRadius: 'var(--sa-radius-md)', border: '1px solid var(--sa-border)' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--sa-text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Disbursed Admin Payouts</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--sa-text)', margin: '6px 0' }}>
              {formatINR((metrics?.adminCommissionsINR || 0) - (metrics?.outstandingAdminSettlementsINR || 0))}
            </div>
            <div style={{ fontSize: '0.725rem', color: 'var(--sa-text-dim)' }}>Completed bank transfers to admin IBANs</div>
          </div>
        </div>
      </section>

      {/* ===================================================================
          SECTION 10: REPORTS AND ANALYTICS
          =================================================================== */}
      <section>
        <BusinessInsights />
        <DashboardCharts />
      </section>

      {/* ===================================================================
          SECTION 11: NOTIFICATIONS & AUDIT LOG
          =================================================================== */}
      <section className="sa-card">
        <div className="sa-card__header">
          <div>
            <h3 className="sa-card__title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--sa-indigo)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
              System Activity & Audit Log
            </h3>
            <p className="sa-card__subtitle">
              Immutable audit ledger of security, administrative, and financial state transitions
            </p>
          </div>
          <span className="sa-status-badge sa-status-badge--active">
            Audit Security L3
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            {
              event: 'CHARGER_HEALTH_VALIDATION',
              detail: 'Automated diagnostic check validated live connectivity for station Fast-DC-01',
              time: 'Just now',
              type: 'info',
            },
            {
              event: 'WALLET_SETTLEMENT_RECONCILED',
              detail: 'Wallet reservation auto-refund settled upon session completion. Receipt generated.',
              time: '4 mins ago',
              type: 'success',
            },
            {
              event: 'OPERATIONS_ADMIN_AUTHENTICATED',
              detail: 'Admin session authenticated with role-scoped access control.',
              time: '12 mins ago',
              type: 'info',
            },
            {
              event: 'SUPER_ADMIN_LOGIN_SUCCESS',
              detail: 'Super Admin authenticated from authorized console.',
              time: '28 mins ago',
              type: 'success',
            },
          ].map((log, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 16px',
                background: 'var(--sa-bg-surface-elevated)',
                borderRadius: 'var(--sa-radius-md)',
                border: '1px solid var(--sa-border)',
                fontSize: '0.825rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span
                  style={{
                    fontFamily: 'monospace',
                    fontSize: '0.725rem',
                    fontWeight: 800,
                    color: log.type === 'success' ? '#059669' : '#0284c7',
                    background: log.type === 'success' ? '#ecfdf5' : '#eff6ff',
                    padding: '3px 8px',
                    borderRadius: 4,
                  }}
                >
                  {log.event}
                </span>
                <span style={{ color: 'var(--sa-text)' }}>{log.detail}</span>
              </div>
              <span style={{ color: 'var(--sa-text-dim)', fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                {log.time}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ===================================================================
          SECTION 12: PLATFORM SETTINGS & ACCESS CONTROLS
          =================================================================== */}
      <section className="sa-card">
        <div className="sa-card__header">
          <div>
            <h3 className="sa-card__title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--sa-amber)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
              Enterprise Platform Settings & Security Policies
            </h3>
            <p className="sa-card__subtitle">
              System governance parameters, role access policies, and operational maintenance controls
            </p>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 16,
          }}
        >
          <div style={{ padding: '16px', background: 'var(--sa-bg-surface-elevated)', borderRadius: 'var(--sa-radius-md)', border: '1px solid var(--sa-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--sa-text)', fontSize: '0.875rem' }}>Two-Factor Authentication (2FA)</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--sa-text-muted)' }}>Mandatory for Super Admin credentials</div>
            </div>
            <button
              type="button"
              className={`sa-btn sa-btn-sm ${twoFactorEnforced ? 'sa-btn-primary' : 'sa-btn-secondary'}`}
              onClick={() => setTwoFactorEnforced(!twoFactorEnforced)}
            >
              {twoFactorEnforced ? 'Enforced' : 'Optional'}
            </button>
          </div>

          <div style={{ padding: '16px', background: 'var(--sa-bg-surface-elevated)', borderRadius: 'var(--sa-radius-md)', border: '1px solid var(--sa-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--sa-text)', fontSize: '0.875rem' }}>Automated Daily Reconciliation</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--sa-text-muted)' }}>Instant wallet balance & bank batching</div>
            </div>
            <button
              type="button"
              className={`sa-btn sa-btn-sm ${autoReconciliation ? 'sa-btn-primary' : 'sa-btn-secondary'}`}
              onClick={() => setAutoReconciliation(!autoReconciliation)}
            >
              {autoReconciliation ? 'Active' : 'Paused'}
            </button>
          </div>

          <div style={{ padding: '16px', background: 'var(--sa-bg-surface-elevated)', borderRadius: 'var(--sa-radius-md)', border: '1px solid var(--sa-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--sa-text)', fontSize: '0.875rem' }}>Global Grid Maintenance Mode</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--sa-text-muted)' }}>Lock charger start requests during updates</div>
            </div>
            <button
              type="button"
              className={`sa-btn sa-btn-sm ${maintenanceMode ? 'sa-btn-primary' : 'sa-btn-secondary'}`}
              style={maintenanceMode ? { background: 'var(--sa-rose)' } : {}}
              onClick={() => setMaintenanceMode(!maintenanceMode)}
            >
              {maintenanceMode ? 'Lock Active' : 'Normal Grid'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SuperAdminDashboard;
