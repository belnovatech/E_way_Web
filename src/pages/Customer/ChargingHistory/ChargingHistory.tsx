import React, { useState } from 'react';
import { CustomerLayout } from '../../../components/customer/CustomerLayout/CustomerLayout';
import { useChargingHistory } from './hooks/useChargingHistory';
import { ChargingHistoryHeader } from './components/ChargingHistoryHeader/ChargingHistoryHeader';
import { ChargingHistorySummary } from './components/ChargingHistorySummary/ChargingHistorySummary';
import { ChargingHistoryFilters } from './components/ChargingHistoryFilters/ChargingHistoryFilters';
import { MoreFiltersModal } from './components/MoreFiltersModal/MoreFiltersModal';
import { ChargingSessionCard } from './components/ChargingSessionCard/ChargingSessionCard';
import { ChargingHistoryEmpty } from './components/ChargingHistoryEmpty/ChargingHistoryEmpty';
import { ChargingHistorySkeleton } from './components/ChargingHistorySkeleton/ChargingHistorySkeleton';
import { ReceiptModal } from '../../../components/ReceiptModal/ReceiptModal';
import { receiptEmailService, ChargingReceipt } from '../../../services/receiptEmailService';
import { useAuth } from '../../../context/AuthContext';
import { authoritativeWalletService } from '../../../services/walletService';
import { ChargingHistoryItem } from '../../../types/customer';
import './ChargingHistory.css';

export const ChargingHistory: React.FC = () => {
  const { user } = useAuth();
  const {
    sessions,
    allSessionsCount,
    isLoading,
    error,
    isExporting,
    toastMessage,
    activeTab,
    setActiveTab,
    advancedFilters,
    setAdvancedFilters,
    summary,
    exportToExcel,
    resetFilters,
    refetch,
  } = useChargingHistory();

  const [isMoreFiltersOpen, setIsMoreFiltersOpen] = useState<boolean>(false);
  const [selectedReceipt, setSelectedReceipt] = useState<ChargingReceipt | null>(null);

  const handleViewReceipt = (sess: ChargingHistoryItem) => {
    let rec = receiptEmailService.getReceiptBySessionId(sess.id);
    if (!rec) {
      const currentWallet = authoritativeWalletService.getBalance();
      const actualCost = Number(sess.totalCostINR || 0);
      const actualEnergy = Number(sess.energyConsumedKWh || 0);
      const actualDurationMins = Number(sess.durationMinutes || 0);
      const computedRate =
        sess.ratePerKWh || (actualEnergy > 0 && actualCost > 0 ? Number((actualCost / actualEnergy).toFixed(2)) : 0);

      rec = receiptEmailService.generateAndSendReceipt({
        sessionId: sess.id,
        stationName: sess.stationName || 'Unknown Station',
        location: (sess as any).location || (sess as any).stationAddress || 'Registered Network Station',
        chargerId: sess.chargerId || '—',
        vehicleName: sess.vehicleName || 'Registered Vehicle',
        energyDeliveredKwh: actualEnergy,
        ratePerKwh: computedRate,
        durationFormatted: `${actualDurationMins} mins`,
        durationSeconds: actualDurationMins * 60,
        startedAt: (sess as any).startedAt || sess.date || new Date().toISOString(),
        stoppedAt: (sess as any).stoppedAt || sess.date || new Date().toISOString(),
        totalCost: actualCost,
        initialWalletBalance: currentWallet + actualCost,
        reservedAmount: actualCost,
        walletRemaining: currentWallet,
        customerName: user?.name || 'Customer',
        customerEmail: user?.email || undefined,
        customerPhone: (user as any)?.phone || undefined,
      });
    }
    setSelectedReceipt(rec);
  };

  const hasActiveAdvancedFilters = Boolean(
    advancedFilters.startDate ||
      advancedFilters.endDate ||
      advancedFilters.stationName ||
      advancedFilters.vehicleName
  );

  const isFiltered = activeTab !== 'All' || hasActiveAdvancedFilters;

  return (
    <CustomerLayout>
      <div className="powergrid-charging-history-page">
        {/* Toast Notification */}
        {toastMessage && (
          <div className="powergrid-charging-history__toast" role="alert">
            <span>⚡ {toastMessage}</span>
          </div>
        )}

        {/* Header matching Screenshot */}
        <ChargingHistoryHeader
          totalCount={summary.totalSessions}
          isExporting={isExporting}
          onExport={exportToExcel}
        />

        {/* 4 Summary Cards matching Screenshot */}
        <ChargingHistorySummary
          totalSessions={summary.totalSessions}
          totalEnergy={summary.totalEnergy}
          totalSpent={summary.totalSpent}
          avgDuration={summary.avgDuration}
        />

        {/* Tabs & More Filters */}
        <ChargingHistoryFilters
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onOpenMoreFilters={() => setIsMoreFiltersOpen(true)}
          hasActiveAdvancedFilters={hasActiveAdvancedFilters}
        />

        {/* Sessions List */}
        <div className="powergrid-charging-history__list-container">
          {isLoading ? (
            <ChargingHistorySkeleton />
          ) : error ? (
            <div className="powergrid-charging-history__error">
              <p>{error}</p>
              <button
                type="button"
                className="powergrid-charging-history__retry-btn"
                onClick={refetch}
              >
                Retry
              </button>
            </div>
          ) : sessions.length === 0 ? (
            <ChargingHistoryEmpty
              isFiltered={isFiltered && allSessionsCount > 0}
              onResetFilters={resetFilters}
            />
          ) : (
            <div className="powergrid-charging-history__list">
              {sessions.map((sess) => (
                <ChargingSessionCard
                  key={sess.id}
                  session={sess}
                  onViewReceipt={handleViewReceipt}
                />
              ))}
            </div>
          )}
        </div>

        {/* Advanced Filters Modal */}
        {isMoreFiltersOpen && (
          <MoreFiltersModal
            filters={advancedFilters}
            onClose={() => setIsMoreFiltersOpen(false)}
            onApply={setAdvancedFilters}
            onReset={resetFilters}
          />
        )}

        {/* Official Fiscal Charging Invoice Modal */}
        {selectedReceipt && (
          <ReceiptModal
            receipt={selectedReceipt}
            onClose={() => setSelectedReceipt(null)}
          />
        )}
      </div>
    </CustomerLayout>
  );
};
