import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Compass,
  Zap,
  Calendar,
  Car,
} from 'lucide-react';
import { chargingSessionService } from '../../services/chargingSessionService';
import './BottomNavigation.css';

export const BottomNavigation: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isChargingActive, setIsChargingActive] = useState<boolean>(() =>
    chargingSessionService.hasActiveSession()
  );

  useEffect(() => {
    const unsub = chargingSessionService.subscribe((session) => {
      setIsChargingActive(!!session && session.status === 'CHARGING');
    });
    return () => unsub();
  }, []);

  const path = location.pathname;

  const isDashboardActive =
    path === '/' ||
    path === '/dashboard' ||
    path === '/home' ||
    path === '/customer/dashboard';

  const isChargersActive =
    path === '/stations' ||
    path === '/explore' ||
    path === '/customer/chargers' ||
    path.startsWith('/station');

  const isChargingActiveTab =
    path === '/charging' ||
    path === '/activity' ||
    path === '/customer/charging' ||
    path.startsWith('/customer/charging');

  const isReservationsActive =
    path === '/reservations' ||
    path === '/bookings' ||
    path === '/customer/reservations';

  const isVehiclesActive =
    path === '/vehicles' ||
    path === '/customer/vehicles' ||
    path === '/my-vehicles';

  return (
    <nav className="eway-bottom-nav" aria-label="Customer Primary Navigation">
      <div className="eway-bottom-nav-inner">
        {/* 1. Dashboard */}
        <button
          type="button"
          className={`eway-nav-tab ${isDashboardActive ? 'eway-nav-tab--active' : ''}`}
          onClick={() => navigate('/customer/dashboard')}
          aria-label="Dashboard"
        >
          <div className="eway-nav-icon-wrap">
            <LayoutDashboard size={20} />
          </div>
          <span className="eway-nav-label">Dashboard</span>
          {isDashboardActive && <span className="eway-nav-active-indicator" />}
        </button>

        {/* 2. Find Chargers */}
        <button
          type="button"
          className={`eway-nav-tab ${isChargersActive ? 'eway-nav-tab--active' : ''}`}
          onClick={() => navigate('/customer/chargers')}
          aria-label="Find Chargers"
        >
          <div className="eway-nav-icon-wrap">
            <Compass size={20} />
          </div>
          <span className="eway-nav-label">Find Chargers</span>
          {isChargersActive && <span className="eway-nav-active-indicator" />}
        </button>

        {/* 3. Quick Charge / Live Charging (Center Prominent Action) */}
        <button
          type="button"
          className={`eway-nav-tab eway-nav-tab--center ${
            isChargingActiveTab ? 'eway-nav-tab--active' : ''
          }`}
          onClick={() => navigate('/customer/charging')}
          aria-label={isChargingActive ? 'Live Charging' : 'Quick Charge'}
        >
          <div className={`eway-nav-center-bubble ${isChargingActive ? 'eway-nav-center-bubble--live' : ''}`}>
            <Zap size={24} className={isChargingActive ? 'animate-pulse' : ''} />
            {isChargingActive && <span className="eway-nav-live-badge">LIVE</span>}
          </div>
          <span className="eway-nav-label eway-nav-label--center">
            {isChargingActive ? 'Live Charge' : 'Quick Charge'}
          </span>
        </button>

        {/* 4. Reservations */}
        <button
          type="button"
          className={`eway-nav-tab ${isReservationsActive ? 'eway-nav-tab--active' : ''}`}
          onClick={() => navigate('/customer/reservations')}
          aria-label="Reservations"
        >
          <div className="eway-nav-icon-wrap">
            <Calendar size={20} />
          </div>
          <span className="eway-nav-label">Reservations</span>
          {isReservationsActive && <span className="eway-nav-active-indicator" />}
        </button>

        {/* 5. My Vehicles */}
        <button
          type="button"
          className={`eway-nav-tab ${isVehiclesActive ? 'eway-nav-tab--active' : ''}`}
          onClick={() => navigate('/customer/vehicles')}
          aria-label="My Vehicles"
        >
          <div className="eway-nav-icon-wrap">
            <Car size={20} />
          </div>
          <span className="eway-nav-label">My Vehicles</span>
          {isVehiclesActive && <span className="eway-nav-active-indicator" />}
        </button>
      </div>
    </nav>
  );
};
