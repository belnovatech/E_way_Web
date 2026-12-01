import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AreaAdminWorkflowBar } from '../../components/AreaAdminWorkflowBar/AreaAdminWorkflowBar';
import { SummaryCards } from '../../components/SummaryCards/SummaryCards';
import { BusinessInsights } from '../../components/BusinessInsights/BusinessInsights';
import { DashboardCharts } from '../../components/DashboardCharts/DashboardCharts';
import { useSuperAdmin } from '../../context/SuperAdminContext';
import { useAuth } from '../../../context/AuthContext';
import { superAdminAnalyticsService } from '../../../api/services/superAdmin/superAdminAnalyticsService';
import { SuperAdminAuditLog } from '../../types/superAdmin';

export const SuperAdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { admins, areas, metrics, setSelectedAreaId, setSelectedAdminId } = useSuperAdmin();

  const [recentLogs, setRecentLogs] = useState<SuperAdminAuditLog[]>([]);
  const [logsLoading, setLogsLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    superAdminAnalyticsService
      .getAuditLogs({ limit: 5 })
      .then((logs) => {
        if (active) setRecentLogs(Array.isArray(logs) ? logs.slice(0, 5) : []);
      })
      .catch(() => {
        if (active) setRecentLogs([]);
      })
      .finally(() => {
        if (active) setLogsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const totalAreaChargers = areas.reduce((acc, a) => acc + (a.totalChargers || 0), 0);
  const activeAreaCount = areas.filter((a) => a.status === 'Active').length;
  const activeAdminsCount = admins.filter((a) => a.status === 'Active').length;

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
              Network Charging Points
            </span>
            <span style={{ background: '#ecfdf5', color: '#059669', borderRadius: 999, padding: '2px 8px', fontSize: '0.725rem', fontWeight: 800 }}>
              {areas.length} Areas
            </span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--sa-text)', margin: '10px 0 4px 0' }}>
            {totalAreaChargers} Chargers
          </div>
          <div style={{ fontSize: '0.775rem', color: 'var(--sa-text-dim)' }}>
            Total registered points across {areas.length} operational areas
          </div>
        </div>

        <div className="sa-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--sa-text-muted)', textTransform: 'uppercase' }}>
              Operational Area Status
            </span>
            <span style={{ background: '#f0fdf4', color: '#10b981', borderRadius: 999, padding: '2px 8px', fontSize: '0.725rem', fontWeight: 800 }}>
              {areas.length > 0 ? `${Math.round((activeAreaCount / areas.length) * 100)}% Active` : '0 Areas'}
            </span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#059669', margin: '10px 0 4px 0' }}>
            {activeAreaCount} / {areas.length} Active
          </div>
          <div style={{ fontSize: '0.775rem', color: 'var(--sa-text-dim)' }}>
            Zones currently online for EV drivers
          </div>
        </div>

        <div className="sa-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--sa-text-muted)', textTransform: 'uppercase' }}>
              Regional Admin Coverage
            </span>
            <span style={{ background: '#eff6ff', color: '#0284c7', borderRadius: 999, padding: '2px 8px', fontSize: '0.725rem', fontWeight: 800 }}>
              Live
            </span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0369a1', margin: '10px 0 4px 0' }}>
            {activeAdminsCount} / {admins.length} Active
          </div>
          <div style={{ fontSize: '0.775rem', color: 'var(--sa-text-dim)' }}>
            Provisioned Operations Admins managing hubs
          </div>
        </div>

        <div className="sa-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--sa-text-muted)', textTransform: 'uppercase' }}>
              Registered EV Drivers
            </span>
            <span style={{ background: '#fef3c7', color: '#d97706', borderRadius: 999, padding: '2px 8px', fontSize: '0.725rem', fontWeight: 800 }}>
              Platform
            </span>
          </div>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--sa-text)', margin: '10px 0 4px 0' }}>
            {metrics?.totalCustomers ?? 0} Drivers
          </div>
          <div style={{ fontSize: '0.775rem', color: 'var(--sa-text-dim)' }}>
            {metrics?.activeCustomers ?? 0} active · {metrics?.newCustomers ?? 0} new in period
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {areas.slice(0, 4).map((area) => (
              <div
                key={area.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 14px',
                  background: '#f8fafc',
                  border: '1px solid var(--sa-border)',
                  borderRadius: 'var(--sa-radius-md)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--sa-text)', fontSize: '0.85rem' }}>
                    {area.name} ({area.code})
                  </div>
                  <div style={{ fontSize: '0.725rem', color: 'var(--sa-text-dim)' }}>
                    {area.city} · {area.totalChargers} chargers · {area.activeCustomers}/{area.totalCustomers} active drivers
                  </div>
                </div>
                <span style={{ fontWeight: 800, color: '#0369a1', fontSize: '0.85rem' }}>
                  {formatINR(area.totalCustomerCollectionsINR || 0)}
                </span>
              </div>
            ))}
            {areas.length === 0 && (
              <p style={{ color: 'var(--sa-text-muted)', fontSize: '0.85rem', margin: 0 }}>
                No operational areas loaded from backend.
              </p>
            )}
          </div>
        </div>

        <div className="sa-card">
          <div className="sa-card__header">
            <div>
              <h3 className="sa-card__title">Collections & Settlement Summary</h3>
              <p className="sa-card__subtitle">Authoritative customer collections vs bank receipts</p>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', background: '#f8fafc', borderRadius: 'var(--sa-radius-md)', border: '1px solid var(--sa-border)' }}>
              <span style={{ color: 'var(--sa-text-muted)', fontWeight: 600, fontSize: '0.85rem' }}>Pending Customer Payments</span>
              <strong style={{ color: '#d97706' }}>{formatINR(metrics?.pendingCustomerPaymentsINR || 0)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', background: '#f8fafc', borderRadius: 'var(--sa-radius-md)', border: '1px solid var(--sa-border)' }}>
              <span style={{ color: 'var(--sa-text-muted)', fontWeight: 600, fontSize: '0.85rem' }}>Refunds & Reversals</span>
              <strong style={{ color: 'var(--sa-rose)' }}>{formatINR(metrics?.refundsAndReversalsINR || 0)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', background: '#f8fafc', borderRadius: 'var(--sa-radius-md)', border: '1px solid var(--sa-border)' }}>
              <span style={{ color: 'var(--sa-text-muted)', fontWeight: 600, fontSize: '0.85rem' }}>Outstanding Settlements</span>
              <strong style={{ color: '#0369a1' }}>{formatINR(metrics?.outstandingAdminSettlementsINR || 0)}</strong>
            </div>
            <button
              type="button"
              className="sa-btn sa-btn-secondary sa-btn-sm"
              onClick={() => navigate('/super-admin/settlements')}
            >
              Open Settlement Verification →
            </button>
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
          {logsLoading ? (
            <div style={{ padding: '16px', color: 'var(--sa-text-muted)', fontSize: '0.85rem' }}>
              Loading latest audit trail from backend...
            </div>
          ) : recentLogs.length === 0 ? (
            <div style={{ padding: '16px', color: 'var(--sa-text-muted)', fontSize: '0.85rem' }}>
              No recent audit events recorded.
            </div>
          ) : (
            recentLogs.map((log) => (
              <div
                key={log.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  background: '#f8fafc',
                  borderRadius: 'var(--sa-radius-md)',
                  border: '1px solid var(--sa-border)',
                  fontSize: '0.825rem',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                  <span
                    style={{
                      fontFamily: 'monospace',
                      fontSize: '0.725rem',
                      fontWeight: 800,
                      color: log.status === 'Success' ? '#059669' : '#0284c7',
                      background: log.status === 'Success' ? '#ecfdf5' : '#eff6ff',
                      padding: '3px 8px',
                      borderRadius: 4,
                    }}
                  >
                    {log.actionType || log.module}
                  </span>
                  <span style={{ color: 'var(--sa-text)', fontWeight: 600 }}>{log.action}</span>
                  <span style={{ color: 'var(--sa-text-muted)' }}>by {log.actor}</span>
                </div>
                <span style={{ color: 'var(--sa-text-dim)', fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                  {log.timestamp}
                </span>
              </div>
            ))
          )}
        </div>
      </section>

      {/* ===================================================================
          SECTION 12: GOVERNANCE & SECURITY QUICK ACCESS
          =================================================================== */}
      <section className="sa-card">
        <div className="sa-card__header">
          <div>
            <h3 className="sa-card__title">Governance & Credential Security</h3>
            <p className="sa-card__subtitle">
              Manage Super Admin access, Operations Admins, and executive audit logs
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="sa-btn sa-btn-secondary sa-btn-sm"
              onClick={() => navigate('/super-admin/audit-logs')}
            >
              Full Audit Trail
            </button>
            <button
              type="button"
              className="sa-btn sa-btn-primary sa-btn-sm"
              onClick={() => navigate('/super-admin/settings')}
            >
              Security Settings
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SuperAdminDashboard;
