import React, { useState, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Menu } from 'lucide-react';
import { customerService } from '../../../services/customerService';
import { CustomerProfile } from '../../../types/customer';
import { BottomNavigation } from '../../layout/BottomNavigation';
import { MoreMenuSheet } from '../../layout/MoreMenuSheet';
import './CustomerLayout.css';

interface CustomerLayoutProps {
  children: ReactNode;
  dark?: boolean;
}

export const CustomerLayout: React.FC<CustomerLayoutProps> = ({ children, dark = true }) => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<CustomerProfile>({
    id: 'usr_bala_01',
    name: 'Bala Krishna',
    phoneNumber: '8074407557',
    email: 'bala@example.com',
    city: 'Vijayawada',
    state: 'Andhra Pradesh',
    walletBalance: 1250,
    avatarInitials: 'BK',
    isProfileComplete: true,
  });
  const [unreadCount, setUnreadCount] = useState<number>(2);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    customerService.getProfile().then(setProfile);

    const fetchUnread = () => {
      customerService.getNotifications().then((notifs) => {
        setUnreadCount(notifs.filter((n) => !n.isRead).length);
      });
    };

    fetchUnread();
    window.addEventListener('powergrid_notifications_updated', fetchUnread);
    return () => {
      window.removeEventListener('powergrid_notifications_updated', fetchUnread);
    };
  }, []);

  return (
    <div className={`powergrid-customer-shell powergrid-customer-shell--dark`}>
      {/* Main Content Area */}
      <div className="powergrid-customer-shell__main-wrapper">
        {/* Mobile Top App Header */}
        <header className="powergrid-customer-shell__mobile-header">
          <div
            className="powergrid-customer-shell__mobile-brand"
            onClick={() => navigate('/customer/dashboard')}
            role="button"
            tabIndex={0}
          >
            <div className="powergrid-mobile-brand-logo-wrap">
              <img
                src="/eway-logo.png"
                alt="Eway to Your EVs"
                className="powergrid-customer-shell__mobile-logo"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </div>
            <div className="powergrid-mobile-brand-text">
              <span className="powergrid-customer-shell__mobile-brand-name">Eway to Your EVs</span>
              <span className="powergrid-customer-shell__mobile-brand-sub">EV Charging Network</span>
            </div>
          </div>

          <div className="powergrid-customer-shell__header-actions">
            {/* Notification Bell */}
            <button
              type="button"
              className="powergrid-customer-shell__mobile-notif"
              onClick={() => navigate('/customer/notifications')}
              aria-label="Notifications"
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="powergrid-customer-shell__mobile-notif-dot">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* More Menu Pill / Avatar */}
            <button
              type="button"
              className="powergrid-customer-shell__avatar-btn"
              onClick={() => setIsMoreMenuOpen(true)}
              aria-label="Open More Menu"
            >
              <div className="powergrid-customer-shell__avatar-circle">
                {profile.avatarInitials || 'BK'}
              </div>
              <Menu size={16} className="powergrid-customer-shell__menu-icon" />
            </button>
          </div>
        </header>

        {/* Page Content View (100% width, full mobile padding) */}
        <main className="powergrid-customer-shell__content" role="main">
          {children}
        </main>

        {/* Primary Bottom Navigation Bar (5 tabs) */}
        <BottomNavigation />

        {/* Slide-Up Secondary Navigation Sheet */}
        <MoreMenuSheet
          isOpen={isMoreMenuOpen}
          onClose={() => setIsMoreMenuOpen(false)}
          unreadCount={unreadCount}
        />
      </div>
    </div>
  );
};

export default CustomerLayout;
