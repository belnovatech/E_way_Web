import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Home } from '../pages/Home/Home';
import { Login } from '../pages/Login/Login';
import { VerifyOTP } from '../pages/Auth/VerifyOTP/VerifyOTP';
import { CompleteProfile } from '../pages/Auth/CompleteProfile/CompleteProfile';
import { CustomerRegister } from '../pages/Auth/CustomerRegister/CustomerRegister';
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
import { AdminLayout } from '../admin/components/AdminLayout/AdminLayout';
import { AdminDashboard } from '../admin/pages/Dashboard/AdminDashboard';
import { AdminZones } from '../admin/pages/Zones/AdminZones';
import { AdminChargingPoints } from '../admin/pages/ChargingPoints/AdminChargingPoints';
import { AdminUsers } from '../admin/pages/Users/AdminUsers';
import { AdminVehicles } from '../admin/pages/Vehicles/AdminVehicles';
import { AdminReservations } from '../admin/pages/Reservations/AdminReservations';
import { AdminChargingSessions } from '../admin/pages/ChargingSessions/AdminChargingSessions';
import { AdminPricing } from '../admin/pages/Pricing/AdminPricing';
import { AdminWalletPayments } from '../admin/pages/WalletPayments/AdminWalletPayments';
import { AdminMaintenance } from '../admin/pages/Maintenance/AdminMaintenance';
import { AdminReports } from '../admin/pages/Reports/AdminReports';
import { AdminNotifications } from '../admin/pages/Notifications/AdminNotifications';
import { AdminRolesPermissions } from '../admin/pages/RolesPermissions/AdminRolesPermissions';
import { AdminAuditLogs } from '../admin/pages/AuditLogs/AdminAuditLogs';
import { AdminSettings } from '../admin/pages/Settings/AdminSettings';
import { ProtectedRoute } from '../components/ProtectedRoute/ProtectedRoute';
import { useAuth } from '../context/AuthContext';

// Super Admin Executive Module
import { SuperAdminLogin } from '../super-admin/pages/Login/SuperAdminLogin';
import { SuperAdminLayout } from '../super-admin/components/SuperAdminLayout/SuperAdminLayout';
import { SuperAdminDashboard } from '../super-admin/pages/Dashboard/SuperAdminDashboard';
import { SuperAdminAreas } from '../super-admin/pages/Areas/SuperAdminAreas';
import { SuperAdminAdmins } from '../super-admin/pages/Admins/SuperAdminAdmins';
import { SuperAdminCustomers } from '../super-admin/pages/Customers/SuperAdminCustomers';
import { SuperAdminPayments } from '../super-admin/pages/Payments/SuperAdminPayments';
import { SuperAdminSettlements } from '../super-admin/pages/Settlements/SuperAdminSettlements';
import { SuperAdminReports } from '../super-admin/pages/Reports/SuperAdminReports';
import { SuperAdminAuditLogs } from '../super-admin/pages/AuditLogs/SuperAdminAuditLogs';
import { SuperAdminSettings } from '../super-admin/pages/Settings/SuperAdminSettings';

/**
 * Smart dispatcher that forwards authenticated users to their authoritative dashboard
 */
const RoleDashboardRedirect: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }
  if (user.role === 'super_admin') {
    return <Navigate to="/super-admin/dashboard" replace />;
  }
  if (user.role === 'admin') {
    return <Navigate to="/admin/dashboard" replace />;
  }
  return <Navigate to="/customer/dashboard" replace />;
};

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Pages & Login Flow */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signin" element={<Navigate to="/login" replace />} />
      <Route path="/admin/login" element={<Login />} />
      <Route path="/super-admin/login" element={<SuperAdminLogin />} />
      <Route path="/auth/customer-login" element={<Login />} />
      <Route path="/register" element={<CustomerRegister />} />
      <Route path="/auth/register" element={<CustomerRegister />} />
      <Route path="/auth/verify-otp" element={<VerifyOTP />} />
      <Route path="/verify-otp" element={<Navigate to="/auth/verify-otp" replace />} />
      <Route path="/auth/complete-profile" element={<CompleteProfile />} />

      {/* Smart Root Dashboards */}
      <Route path="/dashboard" element={<RoleDashboardRedirect />} />
      <Route path="/app" element={<RoleDashboardRedirect />} />

      {/* ================================================================
          1. AUTHENTICATED CUSTOMER ROUTES
          Protected strictly to 'customer' role
          ================================================================ */}
      <Route
        path="/customer/dashboard"
        element={
          <ProtectedRoute allowedRoles={['customer']}>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/customer/chargers"
        element={
          <ProtectedRoute allowedRoles={['customer']}>
            <FindChargers />
          </ProtectedRoute>
        }
      />
      <Route path="/customer/find-chargers" element={<Navigate to="/customer/chargers" replace />} />
      <Route path="/stations" element={<Navigate to="/customer/chargers" replace />} />

      <Route
        path="/customer/reservations"
        element={
          <ProtectedRoute allowedRoles={['customer']}>
            <Reservations />
          </ProtectedRoute>
        }
      />

      <Route
        path="/customer/charging"
        element={
          <ProtectedRoute allowedRoles={['customer']}>
            <LiveCharging />
          </ProtectedRoute>
        }
      />
      <Route
        path="/customer/charging/:sessionId"
        element={
          <ProtectedRoute allowedRoles={['customer']}>
            <LiveCharging />
          </ProtectedRoute>
        }
      />
      <Route path="/customer/live-charging" element={<Navigate to="/customer/charging" replace />} />
      <Route path="/customer/charging-session" element={<Navigate to="/customer/charging" replace />} />
      <Route path="/charging" element={<Navigate to="/customer/charging" replace />} />

      <Route
        path="/customer/vehicles"
        element={
          <ProtectedRoute allowedRoles={['customer']}>
            <MyVehicles />
          </ProtectedRoute>
        }
      />
      <Route path="/customer/my-vehicles" element={<Navigate to="/customer/vehicles" replace />} />
      <Route path="/vehicles" element={<Navigate to="/customer/vehicles" replace />} />

      <Route
        path="/customer/history"
        element={
          <ProtectedRoute allowedRoles={['customer']}>
            <ChargingHistory />
          </ProtectedRoute>
        }
      />
      <Route path="/customer/charging-history" element={<Navigate to="/customer/history" replace />} />
      <Route path="/history" element={<Navigate to="/customer/history" replace />} />

      <Route
        path="/customer/wallet"
        element={
          <ProtectedRoute allowedRoles={['customer']}>
            <Wallet />
          </ProtectedRoute>
        }
      />
      <Route path="/wallet" element={<Navigate to="/customer/wallet" replace />} />

      <Route
        path="/customer/notifications"
        element={
          <ProtectedRoute allowedRoles={['customer']}>
            <Notifications />
          </ProtectedRoute>
        }
      />

      <Route
        path="/customer/support"
        element={
          <ProtectedRoute allowedRoles={['customer']}>
            <Support />
          </ProtectedRoute>
        }
      />

      <Route
        path="/customer/profile"
        element={
          <ProtectedRoute allowedRoles={['customer']}>
            <Profile />
          </ProtectedRoute>
        }
      />

      <Route
        path="/customer/settings"
        element={
          <ProtectedRoute allowedRoles={['customer']}>
            <Settings />
          </ProtectedRoute>
        }
      />

      {/* ================================================================
          2. DEDICATED OPERATIONS ADMIN MODULE
          Protected strictly to 'admin' role
          ================================================================ */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="zones" element={<AdminZones />} />
        <Route path="charging-points" element={<AdminChargingPoints />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="vehicles" element={<AdminVehicles />} />
        <Route path="reservations" element={<AdminReservations />} />
        <Route path="charging-sessions" element={<AdminChargingSessions />} />
        <Route path="pricing" element={<AdminPricing />} />
        <Route path="wallet-payments" element={<AdminWalletPayments />} />
        <Route path="maintenance" element={<AdminMaintenance />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="notifications" element={<AdminNotifications />} />
        <Route path="roles-permissions" element={<AdminRolesPermissions />} />
        <Route path="audit-logs" element={<AdminAuditLogs />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      <Route path="/operations" element={<Navigate to="/admin/dashboard" replace />} />

      {/* ================================================================
          3. SUPER ADMIN EXECUTIVE MODULE
          Protected strictly to 'super_admin' role
          ================================================================ */}
      <Route
        path="/super-admin"
        element={
          <ProtectedRoute allowedRoles={['super_admin']}>
            <SuperAdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<SuperAdminDashboard />} />
        <Route path="areas" element={<SuperAdminAreas />} />
        <Route path="admins" element={<SuperAdminAdmins />} />
        <Route path="customers" element={<SuperAdminCustomers />} />
        <Route path="payments" element={<SuperAdminPayments />} />
        <Route path="settlements" element={<SuperAdminSettlements />} />
        <Route path="reports" element={<SuperAdminReports />} />
        <Route path="audit-logs" element={<SuperAdminAuditLogs />} />
        <Route path="settings" element={<SuperAdminSettings />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
