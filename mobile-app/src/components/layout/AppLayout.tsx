import React, { ReactNode } from 'react';
import { AppHeader } from './AppHeader';
import { BottomNavigation } from './BottomNavigation';
import './AppLayout.css';

interface AppLayoutProps {
  children: ReactNode;
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  hideNav?: boolean;
  hideHeader?: boolean;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  children,
  title,
  showBack,
  onBack,
  hideNav = false,
  hideHeader = false,
}) => {
  return (
    <div className="eway-app-shell">
      {!hideHeader && (
        <AppHeader title={title} showBack={showBack} onBack={onBack} />
      )}

      <main className={`eway-app-main ${hideNav ? 'eway-app-main--no-nav' : ''}`}>
        {children}
      </main>

      {!hideNav && <BottomNavigation />}
    </div>
  );
};

