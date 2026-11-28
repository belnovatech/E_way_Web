import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/adminService';
import { AdminMaintenanceTicket } from '../../types/admin';
import { AdminDataTable, Column } from '../../components/AdminDataTable/AdminDataTable';
import './AdminMaintenance.css';

export const AdminMaintenance: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'maintenance' | 'support'>('maintenance');
  const [tickets, setTickets] = useState<AdminMaintenanceTicket[]>([]);
  const [supportTickets, setSupportTickets] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [replyText, setReplyText] = useState('');
  const [selectedSupportId, setSelectedSupportId] = useState<string | null>(null);

  useEffect(() => {
    loadAllTickets();
  }, []);

  const loadAllTickets = async () => {
    setIsLoading(true);
    try {
      const [maintData, suppData] = await Promise.all([
        adminService.getMaintenanceTickets(),
        adminService.getSupportTickets(),
      ]);
      setTickets(maintData);
      setSupportTickets(suppData);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReplyTicket = async (ticketId: string) => {
    if (!replyText.trim()) return;
    try {
      await adminService.replySupportTicket(ticketId, replyText);
      setReplyText('');
      setSelectedSupportId(null);
      loadAllTickets();
    } catch (e) {
      console.error('Failed to post reply', e);
    }
  };

  const handleUpdateSupportStatus = async (ticketId: string, status: string) => {
    try {
      await adminService.updateSupportTicket(ticketId, status);
      loadAllTickets();
    } catch (e) {
      console.error('Failed to update ticket status', e);
    }
  };

  const maintColumns: Column<AdminMaintenanceTicket>[] = [
    {
      key: 'ticketCode',
      header: 'Ticket ID',
      render: (t) => <span className="pg-admin-maint__code">{t.ticketCode}</span>,
      width: '130px',
    },
    {
      key: 'pointCode',
      header: 'Point & Station',
      render: (t) => (
        <div>
          <div className="pg-admin-maint__point">{t.pointCode}</div>
          <span className="pg-admin-maint__station">{t.stationName}</span>
        </div>
      ),
    },
    {
      key: 'issueDescription',
      header: 'Issue Description',
      render: (t) => <span>{t.issueDescription}</span>,
    },
    {
      key: 'severity',
      header: 'Severity',
      render: (t) => (
        <span className={`pg-admin-maint__sev pg-admin-maint__sev--${t.severity.toLowerCase()}`}>
          {t.severity}
        </span>
      ),
    },
    {
      key: 'technicianAssigned',
      header: 'Assigned Engineer',
      render: (t) => (
        <div>
          <div className="pg-admin-maint__tech">{t.technicianAssigned || 'Unassigned'}</div>
          <span className="pg-admin-maint__team">{t.technicianContact || 'Pending'}</span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (t) => (
        <span className={`pg-admin-maint__status pg-admin-maint__status--${t.status.toLowerCase().replace(/\s+/g, '-')}`}>
          ● {t.status}
        </span>
      ),
    },
    {
      key: 'reportedAt',
      header: 'Reported At',
      render: (t) => <span className="pg-admin-maint__date">{t.reportedAt}</span>,
    },
  ];

  const supportColumns: Column<any>[] = [
    {
      key: 'id',
      header: 'Ticket ID',
      render: (t) => <span className="pg-admin-maint__code">#{t.id}</span>,
      width: '110px',
    },
    {
      key: 'customer',
      header: 'Driver / User',
      render: (t) => (
        <div>
          <div style={{ fontWeight: 600, color: '#f8fafc' }}>{t.customerName || t.userName || 'EV Driver'}</div>
          <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{t.customerPhone || t.phone || 'N/A'}</span>
        </div>
      ),
    },
    {
      key: 'subject',
      header: 'Subject & Description',
      render: (t) => (
        <div>
          <div style={{ fontWeight: 500, color: '#e2e8f0' }}>{t.subject || t.title}</div>
          <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{t.description || t.message}</div>
        </div>
      ),
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (t) => (
        <span className={`pg-admin-maint__sev pg-admin-maint__sev--${(t.priority || 'medium').toLowerCase()}`}>
          {t.priority || 'Medium'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (t) => (
        <select
          value={t.status || 'open'}
          onChange={(e) => handleUpdateSupportStatus(t.id, e.target.value)}
          style={{
            background: '#1e293b',
            color: '#f8fafc',
            border: '1px solid #334155',
            borderRadius: '4px',
            padding: '0.25rem 0.5rem',
            fontSize: '0.85rem',
          }}
        >
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (t) => (
        <div>
          <button
            type="button"
            onClick={() => setSelectedSupportId(selectedSupportId === t.id ? null : t.id)}
            style={{
              background: '#3b82f6',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              padding: '0.35rem 0.75rem',
              fontSize: '0.8rem',
              cursor: 'pointer',
            }}
          >
            {selectedSupportId === t.id ? 'Close' : 'Reply'}
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="pg-admin-maint">
      <div className="pg-admin-maint__header">
        <div>
          <h1 className="pg-admin-maint__title">Field Maintenance & Customer Support</h1>
          <p className="pg-admin-maint__subtitle">
            Manage field technician dispatch, hardware diagnostic alerts, and driver customer support tickets
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            className={`pg-admin-set__btn ${activeTab === 'maintenance' ? '' : 'pg-admin-btn--outline'}`}
            style={{
              background: activeTab === 'maintenance' ? '#10b981' : '#1e293b',
              color: '#fff',
              border: '1px solid #334155',
              padding: '0.5rem 1rem',
              borderRadius: '6px',
              cursor: 'pointer',
            }}
            onClick={() => setActiveTab('maintenance')}
          >
            Hardware Work Orders ({tickets.length})
          </button>
          <button
            type="button"
            className={`pg-admin-set__btn ${activeTab === 'support' ? '' : 'pg-admin-btn--outline'}`}
            style={{
              background: activeTab === 'support' ? '#3b82f6' : '#1e293b',
              color: '#fff',
              border: '1px solid #334155',
              padding: '0.5rem 1rem',
              borderRadius: '6px',
              cursor: 'pointer',
            }}
            onClick={() => setActiveTab('support')}
          >
            Customer Support Tickets ({supportTickets.length})
          </button>
        </div>
      </div>

      {activeTab === 'maintenance' ? (
        <AdminDataTable
          columns={maintColumns}
          data={tickets}
          keyExtractor={(t) => t.id}
          isLoading={isLoading}
        />
      ) : (
        <div>
          {selectedSupportId && (
            <div style={{ background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', padding: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ color: '#f8fafc', fontWeight: 600, marginBottom: '0.5rem' }}>
                Post Official Admin Reply to Ticket #{selectedSupportId}
              </div>
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Type your official response to the customer..."
                style={{
                  width: '100%',
                  background: '#1e293b',
                  border: '1px solid #475569',
                  borderRadius: '6px',
                  color: '#fff',
                  padding: '0.75rem',
                  minHeight: '80px',
                  marginBottom: '0.75rem',
                }}
              />
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => handleReplyTicket(selectedSupportId)}
                  style={{
                    background: '#10b981',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '0.5rem 1.25rem',
                    cursor: 'pointer',
                    fontWeight: 600,
                  }}
                >
                  Send Reply
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedSupportId(null)}
                  style={{
                    background: '#475569',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '0.5rem 1rem',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <AdminDataTable
            columns={supportColumns}
            data={supportTickets}
            keyExtractor={(t) => String(t.id)}
            isLoading={isLoading}
          />
        </div>
      )}
    </div>
  );
};

export default AdminMaintenance;
