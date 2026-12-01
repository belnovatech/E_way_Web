import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Clock,
  Wallet,
  Bell,
  HelpCircle,
  User,
  LogOut,
  X,
  ChevronRight,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { customerService } from '../../services/customerService';
import { authoritativeWalletService } from '../../services/walletService';
import { CustomerProfile } from '../../types/customer';
import './MoreMenuSheet.css';

interface MoreMenuSheetProps {
  isOpen: boolean;
  onClose: () => void;
  unreadCount?: number;
}

export const MoreMenuSheet: React.FC<MoreMenuSheetProps> = ({
  isOpen,
  onClose,
  unreadCount = 2,
}) => {
  const navigate = useNavigate();
  const { logoutUser } = useAuth();
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [balance, setBalance] = useState<number>(() => authoritativeWalletService.getBalance());

  useEffect(() => {
    customerService.getProfile().then(setProfile);
    const unsub = authoritativeWalletService.subscribe(setBalance);
    return () => unsub();
  }, []);

  if (!isOpen) return null;

  const handleNav = (path: string) => {
    onClose();
    navigate(path);
  };

  const handleLogout = () => {
    onClose();
    logoutUser();
    navigate('/login');
  };

  return (
    <div className="more-sheet-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="more-sheet-container" onClick={(e) => e.stopPropagation()}>
        {/* Grab Handle */}
        <div className="more-sheet-handle-bar" />

        {/* Header */}
        <div className="more-sheet-header">
          <div className="more-sheet-profile-card" onClick={() => handleNav('/customer/profile')}>
            <div className="more-sheet-avatar">
              {profile?.avatarInitials || 'BK'}
            </div>
            <div className="more-sheet-user-meta">
              <div className="more-sheet-user-name-row">
                <span className="more-sheet-user-name">{profile?.name || 'Bala Krishna'}</span>
                <span className="more-sheet-verified-badge">
                  <ShieldCheck size={13} /> Verified
                </span>
              </div>
              <span className="more-sheet-user-phone">
                +91 {profile?.phoneNumber || '8074407557'} · {profile?.city || 'Vijayawada'}
              </span>
            </div>
            <ChevronRight size={18} className="more-sheet-profile-arrow" />
          </div>

          <button type="button" className="more-sheet-close-btn" onClick={onClose} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        {/* Wallet Quick Strip */}
        <div className="more-sheet-wallet-strip" onClick={() => handleNav('/customer/wallet')}>
          <div className="more-sheet-wallet-strip-left">
            <div className="more-sheet-wallet-icon-wrap">
              <Wallet size={18} />
            </div>
            <div>
              <span className="more-sheet-wallet-label">Eway Wallet Balance</span>
              <span className="more-sheet-wallet-val">₹{balance.toLocaleString('en-IN')}</span>
            </div>
          </div>
          <button
            type="button"
            className="more-sheet-wallet-add-btn"
            onClick={(e) => {
              e.stopPropagation();
              handleNav('/customer/wallet');
            }}
          >
            + Add Money
          </button>
        </div>

        {/* Navigation Items */}
        <div className="more-sheet-menu-list">
          <button
            type="button"
            className="more-sheet-menu-item"
            onClick={() => handleNav('/customer/history')}
          >
            <div className="more-sheet-menu-item-left">
              <div className="more-sheet-menu-icon more-sheet-menu-icon--cyan">
                <Clock size={19} />
              </div>
              <div className="more-sheet-menu-texts">
                <span className="more-sheet-menu-title">Charging History</span>
                <span className="more-sheet-menu-sub">Past sessions, energy consumed & receipts</span>
              </div>
            </div>
            <ChevronRight size={18} className="more-sheet-menu-arrow" />
          </button>

          <button
            type="button"
            className="more-sheet-menu-item"
            onClick={() => handleNav('/customer/wallet')}
          >
            <div className="more-sheet-menu-item-left">
              <div className="more-sheet-menu-icon more-sheet-menu-icon--green">
                <Wallet size={19} />
              </div>
              <div className="more-sheet-menu-texts">
                <span className="more-sheet-menu-title">Eway Wallet</span>
                <span className="more-sheet-menu-sub">Recharges, balances & transaction history</span>
              </div>
            </div>
            <ChevronRight size={18} className="more-sheet-menu-arrow" />
          </button>

          <button
            type="button"
            className="more-sheet-menu-item"
            onClick={() => handleNav('/customer/notifications')}
          >
            <div className="more-sheet-menu-item-left">
              <div className="more-sheet-menu-icon more-sheet-menu-icon--yellow">
                <Bell size={19} />
              </div>
              <div className="more-sheet-menu-texts">
                <span className="more-sheet-menu-title">Notifications</span>
                <span className="more-sheet-menu-sub">Charging alerts, tariff tips & reminders</span>
              </div>
            </div>
            {unreadCount > 0 && (
              <span className="more-sheet-unread-pill">{unreadCount}</span>
            )}
            <ChevronRight size={18} className="more-sheet-menu-arrow" />
          </button>

          <button
            type="button"
            className="more-sheet-menu-item"
            onClick={() => handleNav('/customer/support')}
          >
            <div className="more-sheet-menu-item-left">
              <div className="more-sheet-menu-icon more-sheet-menu-icon--blue">
                <HelpCircle size={19} />
              </div>
              <div className="more-sheet-menu-texts">
                <span className="more-sheet-menu-title">Customer Support</span>
                <span className="more-sheet-menu-sub">24x7 Helpline, FAQs & ticket desk</span>
              </div>
            </div>
            <ChevronRight size={18} className="more-sheet-menu-arrow" />
          </button>

          <button
            type="button"
            className="more-sheet-menu-item"
            onClick={() => handleNav('/customer/profile')}
          >
            <div className="more-sheet-menu-item-left">
              <div className="more-sheet-menu-icon more-sheet-menu-icon--purple">
                <User size={19} />
              </div>
              <div className="more-sheet-menu-texts">
                <span className="more-sheet-menu-title">Account & Profile</span>
                <span className="more-sheet-menu-sub">Personal details, vehicle garage & preferences</span>
              </div>
            </div>
            <ChevronRight size={18} className="more-sheet-menu-arrow" />
          </button>
        </div>

        {/* App Footer & Logout */}
        <div className="more-sheet-footer">
          <button type="button" className="more-sheet-logout-btn" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Sign Out of Account</span>
          </button>
          <div className="more-sheet-version-tag">
            <span>Eway to Your EVs · Mobile v1.0.0</span>
          </div>
        </div>
      </div>
    </div>
  );
};

