import React, { useState } from 'react';
import { ChargingSummaryData } from '../../../../../types/charging';
import { receiptEmailService, ChargingReceipt } from '../../../../../services/receiptEmailService';
import { ReceiptModal } from '../../../../../components/ReceiptModal/ReceiptModal';
import { useAuth } from '../../../../../context/AuthContext';
import './ChargingSummaryModal.css';

interface ChargingSummaryModalProps {
  summary: ChargingSummaryData | null;
  onDone: () => void;
  onViewHistory: () => void;
}

export const ChargingSummaryModal: React.FC<ChargingSummaryModalProps> = ({
  summary,
  onDone,
  onViewHistory,
}) => {
  const { user } = useAuth();
  const [activeReceipt, setActiveReceipt] = useState<ChargingReceipt | null>(null);

  if (!summary) return null;

  const initialBalance = summary.initialWalletBalanceINR ?? (summary.walletRemaining + summary.totalCost);
  const reservedAmount = summary.reservedAmountINR ?? summary.totalCost;
  const actualCost = summary.totalCost;
  const refundAmount = summary.refundAmountINR ?? Math.max(0, reservedAmount - actualCost);
  const finalBalance = summary.finalWalletBalanceINR ?? summary.walletRemaining;

  const formatINR = (val: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 }).format(val);

  const handleOpenReceipt = () => {
    const existing = receiptEmailService.getReceiptBySessionId(String(summary.sessionId));
    if (existing) {
      setActiveReceipt(existing);
    } else {
      const rec = receiptEmailService.generateAndSendReceipt({
        sessionId: String(summary.sessionId),
        sessionNumber: summary.sessionNumber,
        stationName: summary.stationName,
        location: summary.location,
        chargerId: summary.chargerId,
        vehicleName: summary.vehicleName,
        vehiclePlate: summary.vehiclePlate,
        energyDeliveredKwh: summary.energyDeliveredKwh,
        ratePerKwh: summary.ratePerKwh,
        durationFormatted: summary.durationFormatted,
        durationSeconds: summary.durationSeconds,
        startedAt: summary.startedAt,
        stoppedAt: summary.stoppedAt,
        totalCost: summary.totalCost,
        initialWalletBalance: initialBalance,
        reservedAmount: reservedAmount,
        walletRemaining: finalBalance,
        customerName: user?.name || 'Customer',
        customerEmail: user?.email,
        customerPhone: user?.phoneNumber,
        costBreakdown: summary.costBreakdown,
      });
      setActiveReceipt(rec);
    }
  };

  return (
    <>
      <div
        className="voltgrid-summary-backdrop"
        onClick={onDone}
        role="dialog"
        aria-modal="true"
      >
        <div
          className="voltgrid-summary-modal"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="voltgrid-summary-header">
            <div className="voltgrid-summary-badge">
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h2 className="voltgrid-summary-title">Charging Complete</h2>
            <span className="voltgrid-summary-status">
              ✓ Session settled & wallet updated
            </span>
          </div>

          {/* Body */}
          <div className="voltgrid-summary-body">
            {/* Station & Charger banner */}
            <div className="voltgrid-summary-station-card">
              <div>
                <h4 className="voltgrid-summary-station-card__name">
                  {summary.stationName}
                </h4>
                <p className="voltgrid-summary-station-card__loc">
                  {summary.location}
                </p>
              </div>
              <span className="voltgrid-summary-station-card__badge">
                {summary.chargerId}
              </span>
            </div>

            {/* Metrics Grid */}
            <div className="voltgrid-summary-grid">
              <div className="voltgrid-summary-item">
                <span className="voltgrid-summary-item__label">
                  Energy Delivered
                </span>
                <span className="voltgrid-summary-item__val voltgrid-summary-item__val--lime">
                  {summary.energyDeliveredKwh.toFixed(2)} kWh
                </span>
              </div>

              <div className="voltgrid-summary-item">
                <span className="voltgrid-summary-item__label">Duration</span>
                <span className="voltgrid-summary-item__val">
                  {summary.durationFormatted}
                </span>
              </div>

              <div className="voltgrid-summary-item">
                <span className="voltgrid-summary-item__label">Actual Cost</span>
                <span className="voltgrid-summary-item__val voltgrid-summary-item__val--lime">
                  ₹{summary.totalCost.toFixed(2)}
                </span>
              </div>

              <div className="voltgrid-summary-item">
                <span className="voltgrid-summary-item__label">Rate</span>
                <span className="voltgrid-summary-item__val voltgrid-summary-item__val--cyan">
                  ₹{summary.ratePerKwh}/kWh
                </span>
              </div>

              <div className="voltgrid-summary-item">
                <span className="voltgrid-summary-item__label">Vehicle</span>
                <span className="voltgrid-summary-item__val">
                  {summary.vehicleName}
                </span>
              </div>

              <div className="voltgrid-summary-item">
                <span className="voltgrid-summary-item__label">Final Battery</span>
                <span className="voltgrid-summary-item__val voltgrid-summary-item__val--lime">
                  {summary.finalBatteryPercentage}%
                </span>
              </div>
            </div>

            {/* Automatic Wallet Settlement & Refund Breakdown */}
            <div className="voltgrid-summary-wallet-settlement">
              <div className="voltgrid-summary-wallet-title">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="5" width="20" height="14" rx="2" />
                  <line x1="2" y1="10" x2="22" y2="10" />
                </svg>
                <span>Wallet Settlement & Automatic Refund</span>
              </div>

              <div className="voltgrid-settlement-rows">
                <div className="voltgrid-settlement-row">
                  <span>Initial Wallet Balance</span>
                  <strong>{formatINR(initialBalance)}</strong>
                </div>
                <div className="voltgrid-settlement-row">
                  <span>Pre-Authorized Reservation</span>
                  <span style={{ color: '#f59e0b', fontWeight: 600 }}>-{formatINR(reservedAmount)}</span>
                </div>
                <div className="voltgrid-settlement-row">
                  <span>Actual Charging Consumption</span>
                  <strong style={{ color: '#ef4444' }}>-{formatINR(actualCost)}</strong>
                </div>
                <div className="voltgrid-settlement-row">
                  <span>Unused Amount Refunded</span>
                  <strong style={{ color: '#10b981' }}>+{formatINR(refundAmount)}</strong>
                </div>
                <div className="voltgrid-settlement-row voltgrid-settlement-row--final">
                  <span>Final Available Wallet Balance</span>
                  <strong style={{ color: '#9ae600', fontSize: '1rem' }}>{formatINR(finalBalance)}</strong>
                </div>
              </div>

              {summary.transactionReference && (
                <div className="voltgrid-settlement-tx-ref">
                  Txn Ref: <code>{summary.transactionReference}</code>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="voltgrid-summary-actions">
            <button
              type="button"
              className="voltgrid-summary-receipt-btn"
              onClick={handleOpenReceipt}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
              View / Email Receipt
            </button>
            <button
              type="button"
              className="voltgrid-summary-done-btn"
              onClick={onDone}
            >
              Done
            </button>
            <button
              type="button"
              className="voltgrid-summary-history-btn"
              onClick={onViewHistory}
            >
              History
            </button>
          </div>
        </div>
      </div>

      {activeReceipt && (
        <ReceiptModal receipt={activeReceipt} onClose={() => setActiveReceipt(null)} />
      )}
    </>
  );
};
