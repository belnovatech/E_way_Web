import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Menu, ArrowLeft } from 'lucide-react';
import { customerService } from '../../services/customerService';
import { MoreMenuSheet } from './MoreMenuSheet';
import './AppHeader.css';

interface AppHeaderProps {
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  hasUnread?: boolean;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  title,
  showBack = false,
  onBack,
  hasUnread,
}) => {
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState<number>(2);
  const [isMoreOpen, setIsMoreOpen] = useState<boolean>(false);

  useEffect(() => {
    customerService.getNotifications().then((notifs) => {
      setUnreadCount(notifs.filter((n) => !n.isRead).length);
    });
  }, []);

  const effectiveUnread = hasUnread !== undefined ? (hasUnread ? unreadCount || 2 : 0) : unreadCount;

  return (
    <>
      <header className="eway-mobile-header">
        <div className="eway-mobile-header-inner">
          {showBack ? (
            <div className="eway-mobile-header-left">
              <button
                type="button"
                className="eway-header-back-btn"
                onClick={onBack || (() => navigate(-1))}
                aria-label="Go back"
              >
                <ArrowLeft size={22} />
              </button>
              {title && <h1 className="eway-header-title">{title}</h1>}
            </div>
          ) : (
            <div
              className="eway-mobile-brand-group"
              onClick={() => navigate('/customer/dashboard')}
            >
              <div className="eway-header-logo-wrap">
                <img
                  src="/eway-logo.png"
                  alt="Eway to Your EVs"
                  className="eway-header-logo-img"
                  onError={(e) => {
                    // Fallback in case of image load delay
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
              <div className="eway-header-brand-texts">
                <span className="eway-header-brand-title">Eway to Your EVs</span>
                <span className="eway-header-brand-sub">EV Charging Network</span>
              </div>
            </div>
          )}

          <div className="eway-header-right-actions">
            {/* Notification Bell */}
            <button
              type="button"
              className="eway-header-icon-btn"
              onClick={() => navigate('/customer/notifications')}
              aria-label="Notifications"
            >
              <Bell size={21} />
              {effectiveUnread > 0 && (
                <span className="eway-header-badge">{effectiveUnread}</span>
              )}
            </button>

            {/* More / Menu Drawer Toggle */}
            <button
              type="button"
              className="eway-header-icon-btn eway-header-menu-btn"
              onClick={() => setIsMoreOpen(true)}
              aria-label="Menu"
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </header>

      {/* Slide-up secondary navigation sheet */}
      <MoreMenuSheet
        isOpen={isMoreOpen}
        onClose={() => setIsMoreOpen(false)}
        unreadCount={effectiveUnread}
      />
    </>
  );
};
