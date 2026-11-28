import React from 'react';
import { useSuperAdmin } from '../../context/SuperAdminContext';

export const DashboardCharts: React.FC = () => {
  const { metrics, isLoading } = useSuperAdmin();

  const totalCollections = metrics?.totalSuccessfulCustomerCollectionsINR ?? 0;
  const totalReceipts = metrics?.actualBusinessReceiptsINR ?? 0;
  const outstandingSettlements = metrics?.outstandingAdminSettlementsINR ?? 0;

  const hasVelocityData = totalCollections > 0 || totalReceipts > 0;

  const formatINR = (val: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="sa-charts-grid" style={{ marginBottom: 24 }}>
      {/* Primary Trend Chart */}
      <div className="sa-card">
        <div className="sa-card__header">
          <div>
            <h3 className="sa-card__title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--sa-cyan)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                <polyline points="17 6 23 6 23 12" />
              </svg>
              Financial Velocity: Collections vs Business Receipts
            </h3>
            <p className="sa-card__subtitle">
              Period comparative volume (Customer Collections vs Verified Business Inflows)
            </p>
          </div>

          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', color: 'var(--sa-text-muted)' }}>
              <span style={{ width: 10, height: 10, background: 'var(--sa-lime)', borderRadius: 2 }} />
              Customer Collections
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', color: 'var(--sa-text-muted)' }}>
              <span style={{ width: 10, height: 10, background: 'var(--sa-cyan)', borderRadius: 2 }} />
              Business Receipts
            </div>
          </div>
        </div>

        {/* Dynamic Velocity Graphic */}
        <div
          style={{
            height: '240px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            paddingTop: '20px',
            borderBottom: '1px solid var(--sa-border)',
            paddingBottom: '8px',
          }}
        >
          {isLoading ? (
            <div style={{ color: 'var(--sa-text-muted)', fontSize: '0.85rem' }}>Loading financial velocity metrics...</div>
          ) : !hasVelocityData ? (
            <div style={{ textAlign: 'center', color: 'var(--sa-text-muted)', padding: '24px' }}>
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.4, marginBottom: 8 }}>
                <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                <polyline points="17 6 23 6 23 12" />
              </svg>
              <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>No Collection or Receipt Activity</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--sa-text-dim)', marginTop: 4 }}>
                Real-time collection velocity graphs render as customer charging transactions and bank settlements settle.
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '32px', height: '100%', width: '80%', justifyContent: 'center' }}>
              {/* Collections Bar */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--sa-lime)' }}>{formatINR(totalCollections)}</div>
                <div
                  style={{
                    width: '48px',
                    height: '140px',
                    background: 'linear-gradient(180deg, var(--sa-lime) 0%, rgba(154, 230, 0, 0.4) 100%)',
                    borderRadius: '6px 6px 0 0',
                  }}
                  title={`Collections: ${formatINR(totalCollections)}`}
                />
                <span style={{ fontSize: '0.75rem', color: 'var(--sa-text-muted)' }}>Customer Collections</span>
              </div>
              {/* Receipts Bar */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--sa-cyan)' }}>{formatINR(totalReceipts)}</div>
                <div
                  style={{
                    width: '48px',
                    height: `${Math.max(20, Math.round((totalReceipts / Math.max(1, totalCollections)) * 140))}px`,
                    background: 'linear-gradient(180deg, var(--sa-cyan) 0%, rgba(6, 182, 212, 0.4) 100%)',
                    borderRadius: '6px 6px 0 0',
                  }}
                  title={`Receipts: ${formatINR(totalReceipts)}`}
                />
                <span style={{ fontSize: '0.75rem', color: 'var(--sa-text-muted)' }}>Business Inflows</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Payment Method & Area Distribution */}
      <div className="sa-card">
        <div className="sa-card__header">
          <div>
            <h3 className="sa-card__title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--sa-lime)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 2a10 10 0 0 1 10 10" />
              </svg>
              Settlement Status & Financial Rails
            </h3>
            <p className="sa-card__subtitle">Backend settlement rails across regional zones</p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
              <span style={{ color: 'var(--sa-text)', fontWeight: 600 }}>Outstanding Admin Settlements</span>
              <span style={{ color: 'var(--sa-amber)', fontWeight: 700 }}>
                {formatINR(outstandingSettlements)}
              </span>
            </div>
            <div
              style={{
                height: 8,
                background: 'var(--sa-bg-surface-elevated)',
                borderRadius: 4,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: outstandingSettlements > 0 ? '100%' : '0%',
                  background: 'var(--sa-amber)',
                  borderRadius: 4,
                }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
              <span style={{ color: 'var(--sa-text)', fontWeight: 600 }}>Active Regional Admins</span>
              <span style={{ color: 'var(--sa-lime)', fontWeight: 700 }}>
                {metrics?.activeAdmins ?? 0} / {metrics?.totalAdmins ?? 0}
              </span>
            </div>
            <div
              style={{
                height: 8,
                background: 'var(--sa-bg-surface-elevated)',
                borderRadius: 4,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: metrics?.totalAdmins ? `${Math.round(((metrics.activeAdmins || 0) / metrics.totalAdmins) * 100)}%` : '0%',
                  background: 'var(--sa-lime)',
                  borderRadius: 4,
                }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
              <span style={{ color: 'var(--sa-text)', fontWeight: 600 }}>Active EV Customers</span>
              <span style={{ color: 'var(--sa-cyan)', fontWeight: 700 }}>
                {metrics?.activeCustomers ?? 0} / {metrics?.totalCustomers ?? 0}
              </span>
            </div>
            <div
              style={{
                height: 8,
                background: 'var(--sa-bg-surface-elevated)',
                borderRadius: 4,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: metrics?.totalCustomers ? `${Math.round(((metrics.activeCustomers || 0) / metrics.totalCustomers) * 100)}%` : '0%',
                  background: 'var(--sa-cyan)',
                  borderRadius: 4,
                }}
              />
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: 18,
            padding: 12,
            background: 'var(--sa-bg-surface-elevated)',
            borderRadius: 'var(--sa-radius-md)',
            border: '1px solid var(--sa-border)',
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.75rem',
            color: 'var(--sa-text-muted)',
          }}
        >
          <span>Payment Gateway Connection</span>
          <span style={{ color: 'var(--sa-emerald)', fontWeight: 700 }}>● Active & Connected</span>
        </div>
      </div>
    </div>
  );
};

