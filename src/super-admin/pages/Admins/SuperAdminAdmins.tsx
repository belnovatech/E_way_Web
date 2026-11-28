import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSuperAdmin } from '../../context/SuperAdminContext';
import { AreaAdminWorkflowBar } from '../../components/AreaAdminWorkflowBar/AreaAdminWorkflowBar';
import { superAdminDataService } from '../../services/superAdminDataService';
import { superAdminAuditService } from '../../services/superAdminAuditService';

interface AddAdminFormData {
  name: string;
  email: string;
  phone: string;
  password: string;
  areaId: number;
  commissionRatePercent: number;
  bankName: string;
  accountLast4: string;
  ifsc: string;
}

const INITIAL_ADD_FORM: AddAdminFormData = {
  name: '',
  email: '',
  phone: '',
  password: '',
  areaId: 1,
  commissionRatePercent: 5.0,
  bankName: 'State Bank of India',
  accountLast4: '',
  ifsc: 'SBIN0001234',
};

export const SuperAdminAdmins: React.FC = () => {
  const navigate = useNavigate();
  const { admins, areas, setSelectedAdminId, refreshData } = useSuperAdmin();

  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Add Admin Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addForm, setAddForm] = useState<AddAdminFormData>(INITIAL_ADD_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const filteredAdmins = admins.filter((adm) => {
    const matchesSearch =
      adm.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      adm.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      adm.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      adm.phone.includes(searchTerm) ||
      adm.assignedAreaNames.some((n) => n.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'ALL' || adm.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const formatINR = (n: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleToggleStatus = async (adminId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'Active' ? 'Suspended' : 'Active';
    try {
      await superAdminDataService.updateAdminStatus(adminId, nextStatus as any);
      superAdminAuditService.logAction({
        action: `Admin Account Status Changed: ${adminId}`,
        actionType: 'ADMIN_MOD',
        module: 'Admins',
        targetResource: adminId,
        details: `Changed account status from ${currentStatus} to ${nextStatus}.`,
      });
      showToast(`Admin ${adminId} account status updated to ${nextStatus}.`);
      await refreshData();
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleOpenAddModal = () => {
    setAddForm({
      ...INITIAL_ADD_FORM,
      areaId: areas.length > 0 ? Number(areas[0].id) || 1 : 1,
    });
    setModalError(null);
    setIsAddModalOpen(true);
  };

  const handleCloseAddModal = () => {
    if (isSubmitting) return;
    setIsAddModalOpen(false);
    setModalError(null);
  };

  const handleSubmitAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    // Validation
    if (!addForm.name.trim() || addForm.name.length < 3) {
      setModalError('Full Name must be at least 3 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(addForm.email.trim())) {
      setModalError('Please enter a valid email address.');
      return;
    }
    if (!addForm.phone.trim() || addForm.phone.replace(/\D/g, '').length < 10) {
      setModalError('Phone number must contain at least 10 digits.');
      return;
    }
    if (!addForm.password || addForm.password.length < 8) {
      setModalError('Password must be at least 8 characters long.');
      return;
    }
    if (addForm.accountLast4 && !/^\d{4}$/.test(addForm.accountLast4)) {
      setModalError('Account Last 4 must be exactly 4 digits.');
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await superAdminDataService.createAdmin({
        fullName: addForm.name.trim(),
        email: addForm.email.trim(),
        phone: addForm.phone.trim(),
        password: addForm.password,
        areaIds: [Number(addForm.areaId)],
        commissionRate: Number(addForm.commissionRatePercent),
        bankName: addForm.bankName.trim() || undefined,
        accountLast4: addForm.accountLast4.trim() || undefined,
        ifsc: addForm.ifsc.trim() || undefined,
      });

      superAdminAuditService.logAction({
        action: `Operations Admin Created: ${created.name}`,
        actionType: 'ADMIN_MOD',
        module: 'Admins',
        targetResource: created.id,
        details: `Created new Operations Admin account ${created.name} (${created.email}) assigned to area ID ${addForm.areaId}.`,
      });

      setIsAddModalOpen(false);
      showToast(`Operations Admin ${created.name} (${created.id}) created successfully!`);
      await refreshData();
    } catch (err: any) {
      setModalError(err?.message || 'Failed to create admin account. Please verify input.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {toastMessage && (
        <div style={{
          position: 'fixed',
          top: 24,
          right: 24,
          background: 'var(--sa-lime)',
          color: '#070d18',
          padding: '12px 20px',
          borderRadius: 8,
          fontWeight: 700,
          boxShadow: '0 10px 25px rgba(0,0,0,0.4)',
          zIndex: 1200,
        }}>
          ⚡ {toastMessage}
        </div>
      )}

      <AreaAdminWorkflowBar />

      <div className="sa-card">
        <div className="sa-card__header">
          <div>
            <h2 className="sa-card__title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--sa-lime)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              Assigned Area Admins & Performance Analytics
            </h2>
            <p className="sa-card__subtitle">
              Manage operations managers, track customer collections, commission entitlements, and verified business settlements
            </p>
          </div>

          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <button
              type="button"
              className="sa-btn sa-btn-primary sa-btn-sm"
              onClick={handleOpenAddModal}
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <span>+</span>
              <span>Add Operations Admin</span>
            </button>

            <select
              className="sa-select"
              style={{ width: '150px' }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Suspended">Suspended</option>
              <option value="Pending">Pending</option>
            </select>

            <input
              type="text"
              className="sa-input"
              style={{ width: '220px' }}
              placeholder="Search admin name, ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="sa-table-container">
          <table className="sa-table">
            <thead>
              <tr>
                <th>Admin ID</th>
                <th>Admin Name</th>
                <th>Assigned Area(s)</th>
                <th>Contact Info</th>
                <th>Account Status</th>
                <th className="is-numeric">Customers</th>
                <th className="is-numeric">New Drivers</th>
                <th className="is-numeric">Gross Collections</th>
                <th className="is-numeric">Verified Receipts</th>
                <th className="is-numeric">Outstanding</th>
                <th className="is-numeric">Commission</th>
                <th>Last Activity</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAdmins.length === 0 ? (
                <tr>
                  <td colSpan={13} style={{ textAlign: 'center', padding: '36px', color: 'var(--sa-text-muted)' }}>
                    No operations admin accounts match the selected search criteria.
                  </td>
                </tr>
              ) : (
                filteredAdmins.map((adm) => (
                  <tr key={adm.id}>
                    <td>
                      <code style={{ background: 'rgba(255, 255, 255, 0.06)', padding: '2px 6px', borderRadius: 4, color: 'var(--sa-lime)', fontWeight: 700 }}>
                        {adm.id}
                      </code>
                    </td>
                    <td>
                      <div style={{ fontWeight: 800, color: 'var(--sa-text)' }}>{adm.name}</div>
                      <div style={{ fontSize: '0.725rem', color: 'var(--sa-text-muted)' }}>
                        Joined {adm.joinedDate}
                      </div>
                    </td>
                    <td>
                      {adm.assignedAreaNames.map((areaName, idx) => (
                        <span
                          key={idx}
                          style={{
                            display: 'inline-block',
                            background: 'rgba(6, 182, 212, 0.1)',
                            border: '1px solid rgba(6, 182, 212, 0.2)',
                            color: 'var(--sa-cyan)',
                            padding: '2px 8px',
                            borderRadius: 'var(--sa-radius-pill)',
                            fontSize: '0.725rem',
                            fontWeight: 700,
                            marginRight: 4,
                          }}
                        >
                          {areaName}
                        </span>
                      ))}
                    </td>
                    <td>
                      <div style={{ fontSize: '0.8rem', color: 'var(--sa-text)' }}>{adm.phone}</div>
                      <div style={{ fontSize: '0.725rem', color: 'var(--sa-text-dim)' }}>{adm.email}</div>
                    </td>
                    <td>
                      <span className={`sa-status-badge sa-status-badge--${adm.status.toLowerCase()}`}>
                        {adm.status}
                      </span>
                    </td>
                    <td className="is-numeric" style={{ fontWeight: 700 }}>
                      {adm.totalCustomers}{' '}
                      <span style={{ fontSize: '0.7rem', color: 'var(--sa-text-muted)' }}>
                        ({adm.activeCustomers} act.)
                      </span>
                    </td>
                    <td className="is-numeric" style={{ color: 'var(--sa-lime)', fontWeight: 700 }}>
                      +{adm.newCustomers}
                    </td>
                    <td className="is-numeric" style={{ fontWeight: 800, color: 'var(--sa-lime)' }}>
                      {formatINR(adm.totalCustomerCollectionsINR)}
                    </td>
                    <td className="is-numeric" style={{ fontWeight: 700, color: 'var(--sa-emerald)' }}>
                      {formatINR(adm.actualBusinessReceiptsINR)}
                    </td>
                    <td className="is-numeric" style={{ fontWeight: 700, color: adm.outstandingSettlementINR > 0 ? 'var(--sa-amber)' : 'var(--sa-text-dim)' }}>
                      {formatINR(adm.outstandingSettlementINR)}
                    </td>
                    <td className="is-numeric" style={{ color: 'var(--sa-indigo)', fontWeight: 700 }}>
                      {formatINR(adm.totalCommissionEarnedINR)}{' '}
                      <span style={{ fontSize: '0.7rem', color: 'var(--sa-text-muted)' }}>
                        ({adm.commissionRatePercent}%)
                      </span>
                    </td>
                    <td style={{ fontSize: '0.75rem', color: 'var(--sa-text-muted)' }}>
                      {adm.lastActivity || 'Active'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'nowrap' }}>
                        <button
                          type="button"
                          className="sa-btn sa-btn-primary sa-btn-sm"
                          onClick={() => {
                            setSelectedAdminId(adm.id);
                            navigate('/super-admin/dashboard');
                          }}
                          title="Analyze Admin Performance"
                        >
                          Analyze
                        </button>
                        <button
                          type="button"
                          className="sa-btn sa-btn-secondary sa-btn-sm"
                          onClick={() => {
                            setSelectedAdminId(adm.id);
                            navigate('/super-admin/customers');
                          }}
                          title="View Customers for this Admin"
                        >
                          Customers
                        </button>
                        <button
                          type="button"
                          className="sa-btn sa-btn-secondary sa-btn-sm"
                          onClick={() => {
                            setSelectedAdminId(adm.id);
                            navigate('/super-admin/settlements');
                          }}
                          title="View Settlements for this Admin"
                        >
                          Settlements
                        </button>
                        <button
                          type="button"
                          className="sa-btn sa-btn-secondary sa-btn-sm"
                          style={{ color: adm.status === 'Active' ? 'var(--sa-rose)' : 'var(--sa-emerald)' }}
                          onClick={() => handleToggleStatus(adm.id, adm.status)}
                          title={adm.status === 'Active' ? 'Suspend Admin Access' : 'Activate Admin Access'}
                        >
                          {adm.status === 'Active' ? 'Suspend' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD OPERATIONS ADMIN MODAL */}
      {isAddModalOpen && (
        <div className="pg-admin-charging-point-modal-overlay">
          <div className="pg-admin-charging-point-modal" style={{ maxWidth: 520 }} role="dialog">
            <div className="pg-admin-charging-point-modal-header">
              <h2 className="pg-admin-charging-point-modal-title">
                Provision Operations Admin Account
              </h2>
              <button
                type="button"
                className="pg-admin-charging-point-modal-close"
                onClick={handleCloseAddModal}
              >
                ✕
              </button>
            </div>

            {modalError && (
              <div style={{
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: '#ef4444',
                padding: '10px 14px',
                margin: '12px 20px 0',
                borderRadius: 8,
                fontSize: '0.825rem',
              }}>
                {modalError}
              </div>
            )}

            <form className="pg-admin-charging-point-modal-form" onSubmit={handleSubmitAddAdmin}>
              <div className="pg-admin-charging-point-modal-field">
                <label className="pg-admin-charging-point-modal-label">Full Name</label>
                <input
                  type="text"
                  className="pg-admin-charging-point-modal-input"
                  placeholder="e.g. Suresh Varma"
                  value={addForm.name}
                  onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                  required
                />
              </div>

              <div className="pg-admin-charging-point-modal-field">
                <label className="pg-admin-charging-point-modal-label">Corporate Email</label>
                <input
                  type="email"
                  className="pg-admin-charging-point-modal-input"
                  placeholder="suresh@powergrid.in"
                  value={addForm.email}
                  onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                  required
                />
              </div>

              <div className="pg-admin-charging-point-modal-field">
                <label className="pg-admin-charging-point-modal-label">Official Mobile Phone</label>
                <input
                  type="tel"
                  className="pg-admin-charging-point-modal-input"
                  placeholder="+91 98480 12345"
                  value={addForm.phone}
                  onChange={(e) => setAddForm({ ...addForm, phone: e.target.value })}
                  required
                />
              </div>

              <div className="pg-admin-charging-point-modal-field">
                <label className="pg-admin-charging-point-modal-label">Temporary Password (min. 8 chars)</label>
                <input
                  type="password"
                  className="pg-admin-charging-point-modal-input"
                  placeholder="••••••••"
                  value={addForm.password}
                  onChange={(e) => setAddForm({ ...addForm, password: e.target.value })}
                  required
                />
              </div>

              <div className="pg-admin-charging-point-modal-field">
                <label className="pg-admin-charging-point-modal-label">Assigned Operational Area / Hub</label>
                <select
                  className="pg-admin-charging-point-modal-select"
                  value={addForm.areaId}
                  onChange={(e) => setAddForm({ ...addForm, areaId: Number(e.target.value) })}
                  required
                >
                  {areas.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.code} · {a.name} ({a.city})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pg-admin-charging-point-modal-field">
                <label className="pg-admin-charging-point-modal-label">Commission Rate (%)</label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="100"
                  className="pg-admin-charging-point-modal-input"
                  value={addForm.commissionRatePercent}
                  onChange={(e) => setAddForm({ ...addForm, commissionRatePercent: Number(e.target.value) })}
                  required
                />
              </div>

              <div className="pg-admin-charging-point-modal-field">
                <label className="pg-admin-charging-point-modal-label">Bank Settlement Name</label>
                <input
                  type="text"
                  className="pg-admin-charging-point-modal-input"
                  placeholder="State Bank of India"
                  value={addForm.bankName}
                  onChange={(e) => setAddForm({ ...addForm, bankName: e.target.value })}
                />
              </div>

              <div className="pg-admin-charging-point-modal-field">
                <label className="pg-admin-charging-point-modal-label">Account Last 4 Digits</label>
                <input
                  type="text"
                  maxLength={4}
                  className="pg-admin-charging-point-modal-input"
                  placeholder="4321"
                  value={addForm.accountLast4}
                  onChange={(e) => setAddForm({ ...addForm, accountLast4: e.target.value })}
                />
              </div>

              <div className="pg-admin-charging-point-modal-field pg-admin-charging-point-modal-field--full">
                <label className="pg-admin-charging-point-modal-label">Bank IFSC Code</label>
                <input
                  type="text"
                  className="pg-admin-charging-point-modal-input"
                  placeholder="SBIN0001234"
                  value={addForm.ifsc}
                  onChange={(e) => setAddForm({ ...addForm, ifsc: e.target.value.toUpperCase() })}
                />
              </div>

              <button
                type="submit"
                className="pg-admin-charging-point-modal-submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Provisioning Account...' : 'Provision Operations Admin'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SuperAdminAdmins;
