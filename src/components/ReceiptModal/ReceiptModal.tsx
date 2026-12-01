import React from 'react';
import { ChargingReceipt } from '../../services/receiptEmailService';
import './ReceiptModal.css';

interface ReceiptModalProps {
  receipt: ChargingReceipt | null;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ receipt, onClose }) => {
  if (!receipt) return null;

  const handlePrint = () => {
    window.print();
  };

  const formatINR = (val: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 }).format(val);

  return (
    <div className="vg-receipt-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="vg-receipt-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="vg-receipt-header">
          <div className="vg-receipt-logo">
            <span className="vg-receipt-bolt">⚡</span>
            <div>
              <h3 className="vg-receipt-brand">VoltGrid EV</h3>
              <p className="vg-receipt-meta">National EV Charging Network</p>
            </div>
          </div>
          <button type="button" className="vg-receipt-close-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        {/* Invoice Title & Status */}
        <div className="vg-receipt-title-box">
          <div>
            <h2 className="vg-receipt-title">Charging Session Receipt</h2>
            <div className="vg-receipt-ref">Txn Ref: {receipt.transactionReference}</div>
          </div>
          <div className="vg-receipt-status-pill">
            ✓ {receipt.paymentStatus}
          </div>
        </div>

        {/* Notice for Email */}
        {receipt.deliveryStatus === 'SENT' && receipt.customerEmail ? (
          <div className="vg-receipt-email-notice">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
              <polyline points="22,6 12,13 2,6" />
            </svg>
            <span>Receipt emailed to: <strong>{receipt.customerEmail}</strong></span>
          </div>
        ) : receipt.customerEmail ? (
          <div className="vg-receipt-email-warning">
            <span>
              Receipt saved for <strong>{receipt.customerEmail}</strong>. Automated SMTP email dispatch requires backend email endpoint configuration.
            </span>
          </div>
        ) : (
          <div className="vg-receipt-email-warning">
            <span>No email registered. Add your email in Profile to enable automated email receipts.</span>
          </div>
        )}

        {/* Body Details */}
        <div className="vg-receipt-body">
          {/* Driver & Station Row */}
          <div className="vg-receipt-section">
            <div className="vg-receipt-grid-2">
              <div>
                <span className="vg-receipt-label">Billed To</span>
                <div className="vg-receipt-val vg-receipt-val--highlight">{receipt.customerName}</div>
                {receipt.customerPhone && <div className="vg-receipt-sub">{receipt.customerPhone}</div>}
              </div>
              <div>
                <span className="vg-receipt-label">Station & Charger</span>
                <div className="vg-receipt-val">{receipt.stationName}</div>
                <div className="vg-receipt-sub">{receipt.chargerId} · {receipt.location}</div>
              </div>
            </div>
          </div>

          {/* Session Metrics */}
          <div className="vg-receipt-section">
            <div className="vg-receipt-grid-3">
              <div>
                <span className="vg-receipt-label">Vehicle</span>
                <div className="vg-receipt-val">{receipt.vehicleName}</div>
                <div className="vg-receipt-sub">{receipt.vehiclePlate}</div>
              </div>
              <div>
                <span className="vg-receipt-label">Delivered Energy</span>
                <div className="vg-receipt-val vg-receipt-val--cyan">{receipt.energyDeliveredKwh.toFixed(2)} kWh</div>
                <div className="vg-receipt-sub">Tariff: ₹{receipt.ratePerKwh}/kWh</div>
              </div>
              <div>
                <span className="vg-receipt-label">Duration</span>
                <div className="vg-receipt-val">{receipt.durationFormatted}</div>
                <div className="vg-receipt-sub">{receipt.initialBatteryPercentage}% → {receipt.finalBatteryPercentage}%</div>
              </div>
            </div>
          </div>

          {/* Financial Settlement Breakdown (Mandatory Audit) */}
          <div className="vg-receipt-section vg-receipt-financials">
            <h4 className="vg-receipt-section-title">Wallet Financial Settlement Ledger</h4>
            
            <div className="vg-receipt-ledger-table">
              <div className="vg-receipt-ledger-row">
                <span>Original Wallet Balance</span>
                <strong>{formatINR(receipt.initialWalletBalanceINR)}</strong>
              </div>
              <div className="vg-receipt-ledger-row">
                <span>Estimated Amount Reserved</span>
                <span style={{ color: '#f59e0b', fontWeight: 600 }}>-{formatINR(receipt.reservedAmountINR)}</span>
              </div>
              <div className="vg-receipt-ledger-row">
                <span>Actual Energy & Service Cost</span>
                <strong style={{ color: '#ef4444' }}>-{formatINR(receipt.actualCostINR)}</strong>
              </div>
              <div className="vg-receipt-ledger-row">
                <span>Unused Reserved Funds Refunded</span>
                <strong style={{ color: '#10b981' }}>+{formatINR(receipt.refundAmountINR)}</strong>
              </div>
              <div className="vg-receipt-ledger-row vg-receipt-ledger-row--total">
                <span>Final Wallet Balance</span>
                <strong style={{ color: '#9ae600', fontSize: '1.05rem' }}>{formatINR(receipt.finalWalletBalanceINR)}</strong>
              </div>
            </div>
          </div>

          <div className="vg-receipt-footer-meta">
            <div>Session ID: <code>{receipt.sessionId}</code></div>
            <div>Started: {new Date(receipt.startedAt).toLocaleString('en-IN')}</div>
            <div>Completed: {new Date(receipt.stoppedAt).toLocaleString('en-IN')}</div>
          </div>
        </div>

        {/* Actions */}
        <div className="vg-receipt-actions">
          <button type="button" className="vg-receipt-btn vg-receipt-btn-primary" onClick={handlePrint}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="6 9 6 2 18 2 18 9" />
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <rect x="6" y="14" width="12" height="8" />
            </svg>
            Print / Save Receipt
          </button>
          <button type="button" className="vg-receipt-btn vg-receipt-btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
