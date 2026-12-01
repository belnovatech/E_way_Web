import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CustomerLogin } from '../pages/Auth/CustomerLogin/CustomerLogin';
import { VerifyOTP } from '../pages/Auth/VerifyOTP/VerifyOTP';
import { CompleteProfile } from '../pages/Auth/CompleteProfile/CompleteProfile';
import { Dashboard } from '../pages/Customer/Dashboard/Dashboard';
import { FindChargers } from '../pages/Customer/FindChargers/FindChargers';
import { Reservations } from '../pages/Customer/Reservations/Reservations';
import { MyVehicles } from '../pages/Customer/MyVehicles/MyVehicles';
import { ChargingHistory } from '../pages/Customer/ChargingHistory/ChargingHistory';
import { Wallet } from '../pages/Customer/Wallet/Wallet';
import { Notifications } from '../pages/Customer/Notifications/Notifications';
import { Support } from '../pages/Customer/Support/Support';
import { Profile } from '../pages/Customer/Profile/Profile';
import { Settings } from '../pages/Customer/Settings/Settings';
import { LiveCharging } from '../pages/Customer/Charging/LiveCharging';
import { ProtectedRoute } from './ProtectedRoute';

/**
 * RootRoute: On app startup or root navigation,
 * if the user has an active authenticated session, direct them to Dashboard.
 * If NOT logged in (e.g. freshly installed APK, unauthenticated, or after logout),
 * show the Login screen first.
 */
const RootRoute: React.FC = () => {
  const { isAuthenticated } = useAuth();
  return <Navigate to={isAuthenticated ? '/customer/dashboard' : '/login'} replace />;
};

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Root & Landing: Login first unless authenticated */}
      <Route path="/" element={<RootRoute />} />
      <Route path="/dashboard" element={<RootRoute />} />
      <Route path="/home" element={<RootRoute />} />
      <Route path="/app" element={<RootRoute />} />

      {/* Public Customer Authentication */}
      <Route path="/login" element={<CustomerLogin />} />
      <Route path="/signin" element={<Navigate to="/login" replace />} />
      <Route path="/auth/customer-login" element={<CustomerLogin />} />
      <Route path="/auth/verify-otp" element={<VerifyOTP />} />
      <Route path="/verify-otp" element={<Navigate to="/auth/verify-otp" replace />} />
      <Route path="/auth/complete-profile" element={<CompleteProfile />} />

      {/* Authenticated Customer Routes */}
      <Route
        path="/customer/dashboard"
        element={
          <ProtectedRoute allowedRoles={['customer', 'admin']}>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/customer/chargers"
        element={
          <ProtectedRoute allowedRoles={['customer', 'admin']}>
            <FindChargers />
          </ProtectedRoute>
        }
      />
      <Route path="/customer/find-chargers" element={<Navigate to="/customer/chargers" replace />} />
      <Route path="/stations" element={<Navigate to="/customer/chargers" replace />} />
      <Route path="/explore" element={<Navigate to="/customer/chargers" replace />} />

      <Route
        path="/customer/charging"
        element={
          <ProtectedRoute allowedRoles={['customer', 'admin']}>
            <LiveCharging />
          </ProtectedRoute>
        }
      />
      <Route path="/customer/live-charging" element={<Navigate to="/customer/charging" replace />} />
      <Route path="/customer/charging-session" element={<Navigate to="/customer/charging" replace />} />
      <Route path="/charging" element={<Navigate to="/customer/charging" replace />} />
      <Route path="/activity" element={<Navigate to="/customer/charging" replace />} />

      <Route
        path="/customer/reservations"
        element={
          <ProtectedRoute allowedRoles={['customer', 'admin']}>
            <Reservations />
          </ProtectedRoute>
        }
      />
      <Route path="/reservations" element={<Navigate to="/customer/reservations" replace />} />
      <Route path="/bookings" element={<Navigate to="/customer/reservations" replace />} />

      <Route
        path="/customer/vehicles"
        element={
          <ProtectedRoute allowedRoles={['customer', 'admin']}>
            <MyVehicles />
          </ProtectedRoute>
        }
      />
      <Route path="/customer/my-vehicles" element={<Navigate to="/customer/vehicles" replace />} />
      <Route path="/vehicles" element={<Navigate to="/customer/vehicles" replace />} />

      <Route
        path="/customer/history"
        element={
          <ProtectedRoute allowedRoles={['customer', 'admin']}>
            <ChargingHistory />
          </ProtectedRoute>
        }
      />
      <Route path="/customer/charging-history" element={<Navigate to="/customer/history" replace />} />
      <Route path="/history" element={<Navigate to="/customer/history" replace />} />

      <Route
        path="/customer/wallet"
        element={
          <ProtectedRoute allowedRoles={['customer', 'admin']}>
            <Wallet />
          </ProtectedRoute>
        }
      />
      <Route path="/wallet" element={<Navigate to="/customer/wallet" replace />} />

      <Route
        path="/customer/notifications"
        element={
          <ProtectedRoute allowedRoles={['customer', 'admin']}>
            <Notifications />
          </ProtectedRoute>
        }
      />
      <Route path="/notifications" element={<Navigate to="/customer/notifications" replace />} />

      <Route
        path="/customer/support"
        element={
          <ProtectedRoute allowedRoles={['customer', 'admin']}>
            <Support />
          </ProtectedRoute>
        }
      />
      <Route path="/support" element={<Navigate to="/customer/support" replace />} />

      <Route
        path="/customer/profile"
        element={
          <ProtectedRoute allowedRoles={['customer', 'admin']}>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route path="/profile" element={<Navigate to="/customer/profile" replace />} />

      <Route
        path="/customer/settings"
        element={
          <ProtectedRoute allowedRoles={['customer', 'admin']}>
            <Settings />
          </ProtectedRoute>
        }
      />
      <Route path="/settings" element={<Navigate to="/customer/settings" replace />} />

      {/* Catch-all fallback */}
      <Route path="*" element={<RootRoute />} />
    </Routes>
  );
};
