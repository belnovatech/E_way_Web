# VoltGrid EV (E-Way Electrical API) — API Integration Architecture

## 1. Overview
- **Backend Base URL**: `https://eway-api-33je.onrender.com` (configured via `VITE_API_BASE_URL`)
- **API Specification**: OpenAPI 3.1.0 — *E-Way Electrical API v1.0.0* (`124` operations across `11` functional modules)
- **Authentication Scheme**: HTTP Bearer JWT (`Authorization: Bearer <token>`), plus optional `x-charger-key` header for OCPP Charger Gateway telemetry endpoints.
- **Frontend Framework**: React 18 + TypeScript + Vite + React Router v6.

## 2. Layered Folder Structure

```text
src/
  api/
    config/
      apiConfig.ts          # Base URL, timeouts, storage keys, auth header helpers
      apiEndpoints.ts       # All 124 typed endpoint constants and path builders
    client/
      apiClient.ts          # Centralized fetch client with interceptors, timeout, blob/CSV support
      apiErrorHandler.ts    # Normalized ApiError & FastAPI/Pydantic validation error parser
      requestInterceptor.ts # Attaches Bearer token, Content-Type, and custom headers
      responseInterceptor.ts# Handles 401 session expiry events, JSON/text/CSV parsing
    services/
      auth/authApiService.ts                  # 6 Auth endpoints
      stations/stationsApiService.ts          # 7 Stations & Operations endpoints
      customer/customerProfileService.ts      # Profile, settings, dashboard, legacy summary
      customer/customerVehiclesService.ts     # Customer vehicles CRUD + default + legacy list
      customer/customerReservationsService.ts # Reservations list, create, detail, cancel
      customer/customerHistoryService.ts      # Charging history query
      customer/customerSupportService.ts      # Customer support tickets & replies
      charging/chargingApiService.ts          # 4 Live Charging Session endpoints
      wallet/walletApiService.ts              # Balance, ledger, CSV statement, topup intents/confirm
      wallet/paymentMethodsApiService.ts      # Saved cards, UPI, netbanking, default, delete
      notifications/notificationsApiService.ts# 3 Notification endpoints
      admin/adminDashboardService.ts          # Admin dashboard & reports/CSV export
      admin/adminZonesStationsService.ts      # Admin zones & stations CRUD
      admin/adminChargersService.ts           # Admin charging points CRUD
      admin/adminUsersVehiclesService.ts      # Admin users & vehicles management
      admin/adminSessionsReservationsService.ts# Admin sessions, remote stop, refund, reservations
      admin/adminPricingWalletService.ts      # Admin tariffs CRUD & wallet transactions/adjustments
      admin/adminMaintenanceService.ts        # Admin field engineers & maintenance tickets workflow
      admin/adminSupportSettingsAuditService.ts# Admin support tickets, system settings, audit logs
      roles/rolesPermissionsApiService.ts     # 9 RBAC permissions, roles, and staff endpoints
      superAdmin/superAdminAreasAdminsService.ts# Super Admin areas & admins CRUD/status/areas
      superAdmin/superAdminFinanceService.ts  # Super Admin customers, transactions, settlements
      superAdmin/superAdminAnalyticsService.ts# Super Admin dashboard, audit logs, JSON/CSV reports
      ocpp/ocppGatewayApiService.ts           # 3 OCPP Charger Gateway telemetry endpoints
      health/healthApiService.ts              # 1 Health endpoint
    hooks/
      useApi.ts             # Generic async API state hook (loading, error, data, execute)
      useAuthApi.ts         # Session & /v1/auth/me sync hook
    utils/
      apiValidation.ts      # Client-side payload validators matching OpenAPI constraints
      responseFormatter.ts  # Defensive response unwrappers & DTO normalizers
  components/
    common/
      Loader.tsx / Loader.css
      ErrorMessage.tsx / ErrorMessage.css
      EmptyState.tsx / EmptyState.css
      ConfirmDialog.tsx / ConfirmDialog.css
      StatusBadge.tsx / StatusBadge.css
```

## 3. Authentication & Session Lifecycle
1. **Customer Auth**: `POST /v1/auth/send-otp` → `POST /v1/auth/verify-otp` → stores JWT in `sessionStorage` (`vg_auth_token`) and hydrates `AuthContext`. If `isProfileComplete === false`, routes to `/auth/complete-profile` (`PATCH /v1/customer/profile`).
2. **Admin & Super Admin Auth**: `POST /v1/auth/login` with `{ email, password, role }` → stores JWT in `sessionStorage` and syncs with `AuthContext` (and `SuperAdminContext`). No passwords or private keys are hardcoded in frontend code.
3. **Session Hydration & Expiry**: On app boot, `AuthContext` calls `GET /v1/auth/me` when a stored token is present to verify token validity and fetch live permissions/role. On HTTP `401`, `responseInterceptor` emits `vg:auth:unauthorized` so the app cleanly clears session state and redirects to login.
4. **Logout & Password Update**: `logoutUser()` invokes `POST /v1/auth/logout` before clearing local session state. `AdminSettings` and `SuperAdminSettings` expose `POST /v1/auth/change-password`.

## 4. Error Handling & Resilience
- Timeout defaults to `15000ms` (configurable per call, `30000ms` for CSV/reports or cold-start tolerance).
- FastAPI/Pydantic validation arrays (`errors: [{ field, message }]` or `detail: [...]`) are parsed into human-readable messages.
- CSV exports (`/v1/wallet/statement.csv`, `/v1/admin/reports/sessions.csv`, `/v1/super-admin/reports/{report_type}?format=csv`) use authenticated blob downloads via `apiClient.downloadBlob`.
