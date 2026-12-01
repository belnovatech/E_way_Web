import React, { useState, useEffect } from 'react';
import { AdminWalletTransaction } from '../../types/admin';
import { AdminDataTable, Column } from '../../components/AdminDataTable/AdminDataTable';
import { adminService } from '../../services/adminService';
import './AdminWalletPayments.css';

export const AdminWalletPayments: React.FC = () => {
  const [transactions, setTransactions] = useState<AdminWalletTransaction[]>([]);
  const [filtered, setFiltered] = useState<AdminWalletTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    setIsLoading(true);
    try {
      const res = await adminService.getWalletTransactions();
      const list = Array.isArray(res) ? res.map((t: any) => ({
        id: String(t.id || t.transactionRef || t.referenceNumber),
        transactionRef: t.transactionRef || t.referenceNumber || String(t.id),
        gatewayTxnId: t.gatewayTxnId || t.gatewayReferenceId || 'Settled',
        userName: t.userName || t.customerName || 'Registered Driver',
        userId: String(t.userId || t.customerId || ''),
        amountINR: Number(t.amountINR || t.amount || 0),
        type: (t.type === 'recharge' || t.type === 'Topup' ? 'Topup' : t.type === 'charging' ? 'SessionDebit' : 'Refund') as AdminWalletTransaction['type'],
        paymentGateway: t.paymentGateway || t.paymentMethod || 'UPI',
        status: t.status || 'Completed',
        timestamp: t.timestamp || t.date || t.createdAt || 'Recent',
      })) : [];
      setTransactions(list);
      setFiltered(list);
    } catch {
      setTransactions([]);
      setFiltered([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (term: string) => {
    const q = term.toLowerCase();
    setFiltered(
      transactions.filter(
        (t) =>
          (t.transactionRef || t.gatewayTxnId || '').toLowerCase().includes(q) ||
          (t.userName || t.customerName || '').toLowerCase().includes(q) ||
          (t.paymentGateway || t.paymentMethod || '').toLowerCase().includes(q) ||
          t.type.toLowerCase().includes(q)
      )
    );
  };

  const columns: Column<AdminWalletTransaction>[] = [
    {
      key: 'transactionRef',
      header: 'Reference ID',
      render: (t) => <span className="pg-admin-wall__ref">{t.transactionRef || t.gatewayTxnId}</span>,
      width: '140px',
    },
    {
      key: 'userName',
      header: 'User / Driver',
      render: (t) => (
        <div>
          <div className="pg-admin-wall__user">{t.userName || t.customerName}</div>
          <span className="pg-admin-wall__uid">{t.userId || t.customerPhone}</span>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Transaction Type',
      render: (t) => <span className="pg-admin-wall__type">{t.type}</span>,
    },
    {
      key: 'paymentGateway',
      header: 'Method / Gateway',
      render: (t) => <span>{t.paymentGateway || t.paymentMethod}</span>,
    },
    {
      key: 'amountINR',
      header: 'Amount (INR)',
      render: (t) => {
        const isCredit = t.type === 'Topup' || t.type === 'Refund';
        return (
          <span className={`pg-admin-wall__amt ${isCredit ? 'pg-admin-wall__amt--credit' : 'pg-admin-wall__amt--debit'}`}>
            {isCredit ? '+' : '-'}₹{t.amountINR.toLocaleString('en-IN')}
          </span>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (t) => (
        <span className="pg-admin-wall__badge pg-admin-wall__badge--success">
          ✓ {t.status}
        </span>
      ),
    },
    {
      key: 'timestamp',
      header: 'Date & Time',
      render: (t) => <span className="pg-admin-wall__time">{t.timestamp}</span>,
    },
  ];

  return (
    <div className="pg-admin-wall">
      <div className="pg-admin-wall__header">
        <div>
          <h1 className="pg-admin-wall__title">Wallet & Payment Gateways</h1>
          <p className="pg-admin-wall__subtitle">
            Audit gateway settlements, instant wallet top-ups, and debit transactions
          </p>
        </div>
      </div>

      <AdminDataTable
        columns={columns}
        data={filtered}
        keyExtractor={(t) => t.id}
        isLoading={isLoading}
        searchPlaceholder="Search reference, customer, gateway..."
        onSearch={handleSearch}
        pagination={{ pageSize: 8 }}
      />
    </div>
  );
};
export default AdminWalletPayments;
