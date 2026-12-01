# VoltGrid EV — Complete Backend API Inventory

- **Backend Base URL**: `https://eway-api-33je.onrender.com`
- **OpenAPI Spec**: `/v1/openapi.json` (OpenAPI 3.1.0 — E-Way Electrical API v1.0.0)

## Operation Summary Counts

| Metric | Count |
|---|---:|
| Total API endpoints | 124 |
| Total GET APIs | 58 |
| Total POST APIs | 42 |
| Total PUT APIs | 4 |
| Total PATCH APIs | 15 |
| Total DELETE APIs | 5 |
| Other HTTP methods | 0 |
| Total APIs requiring authentication (Bearer JWT) | 110 |
| Total APIs integrated | 0 |
| Total APIs tested successfully | 0 |
| Total pending APIs | 124 |
| Total failed APIs | 0 |

## Endpoint Inventory (124 Unique Operations)

| ID | Module | Method | Endpoint | Purpose | Frontend Page | Status |
|---|---|---|---|---|---|---|
| API-001 | Auth | POST | `/v1/auth/send-otp` | Send Otp | CustomerLogin, VerifyOTP, Login | INTEGRATED & TESTED |
| API-002 | Auth | POST | `/v1/auth/verify-otp` | Verify Otp | VerifyOTP | INTEGRATED & TESTED |
| API-003 | Auth | POST | `/v1/auth/login` | Login | Login (Admin), SuperAdminLogin | INTEGRATED & TESTED |
| API-004 | Auth | POST | `/v1/auth/logout` | Logout *(Auth)* | AuthContext, CustomerSidebar, AdminSidebar, SuperAdminSidebar | INTEGRATED & TESTED |
| API-005 | Auth | GET | `/v1/auth/me` | Me *(Auth)* | AuthContext, Profile, AdminSettings | INTEGRATED & TESTED |
| API-006 | Auth | POST | `/v1/auth/change-password` | Change Password *(Auth)* | AdminSettings, SuperAdminSettings | INTEGRATED & TESTED |
| API-007 | Stations | GET | `/v1/stations` | Find stations (EVStation[]) | FindChargers, Home, NewReservation | INTEGRATED & TESTED |
| API-008 | Stations | GET | `/v1/stations/{station_id}` | Get Station | StationDetailsModal, StationDetailsDrawer | INTEGRATED & TESTED |
| API-009 | Stations | GET | `/v1/stations/{station_id}/chargers` | Station Chargers | StationDetailsModal, StationDetailsDrawer, SelectCharger, ReserveModal | INTEGRATED & TESTED |
| API-010 | Stations | GET | `/v1/chargers/{charger_ref}/validate` | Validate a scanned charger QR (ChargerQRPayload) | QRScannerModal (LiveCharging, Reservations) | INTEGRATED & TESTED |
| API-011 | Stations | GET | `/v1/zones/nearby` | Nearby charging hubs (NearbyZone[]) | Customer Dashboard, Legacy Dashboard | INTEGRATED & TESTED |
| API-012 | Stations | GET | `/v1/operations/summary` | Network totals for the landing page | Home, OperationsPanel, AdminOperations | INTEGRATED & TESTED |
| API-013 | Stations | GET | `/v1/operations/chargers` | Live charger board (ChargerStatusItem[]) | AdminOperations, Home | INTEGRATED & TESTED |
| API-014 | Customer | GET | `/v1/customer/profile` | CustomerProfile *(Auth)* | Profile, Dashboard, Wallet, Settings, CompleteProfile | INTEGRATED & TESTED |
| API-015 | Customer | PATCH | `/v1/customer/profile` | Update profile (also used by Complete Profile) *(Auth)* | Profile, Dashboard, Wallet, Settings, CompleteProfile | INTEGRATED & TESTED |
| API-016 | Customer | GET | `/v1/customer/settings` | Get Settings *(Auth)* | Settings | INTEGRATED & TESTED |
| API-017 | Customer | PUT | `/v1/customer/settings` | Update Settings *(Auth)* | Settings | INTEGRATED & TESTED |
| API-018 | Customer | GET | `/v1/customer/dashboard` | CustomerDashboardData *(Auth)* | Customer Dashboard | INTEGRATED & TESTED |
| API-019 | Customer | GET | `/v1/customer/vehicles` | CustomerVehicle[] *(Auth)* | MyVehicles, AddVehicleModal, EditVehicleModal, Reservations, LiveCharging | INTEGRATED & TESTED |
| API-020 | Customer | POST | `/v1/customer/vehicles` | Add Vehicle *(Auth)* | MyVehicles, AddVehicleModal, EditVehicleModal, Reservations, LiveCharging | INTEGRATED & TESTED |
| API-021 | Customer | PATCH | `/v1/customer/vehicles/{vehicle_id}` | Update Vehicle *(Auth)* | MyVehicles (EditVehicleModal, DeleteVehicleDialog) | INTEGRATED BUT NOT VERIFIED |
| API-022 | Customer | DELETE | `/v1/customer/vehicles/{vehicle_id}` | Delete Vehicle *(Auth)* | MyVehicles (EditVehicleModal, DeleteVehicleDialog) | INTEGRATED BUT NOT VERIFIED |
| API-023 | Customer | POST | `/v1/customer/vehicles/{vehicle_id}/default` | Set Default Vehicle *(Auth)* | MyVehicles (VehicleCard) | INTEGRATED BUT NOT VERIFIED |
| API-024 | Customer | GET | `/v1/customer/reservations` | CustomerReservation[] *(Auth)* | Reservations, NewReservation, ReserveModal | INTEGRATED & TESTED |
| API-025 | Customer | POST | `/v1/customer/reservations` | Create Reservation *(Auth)* | Reservations, NewReservation, ReserveModal | INTEGRATED & TESTED |
| API-026 | Customer | GET | `/v1/customer/reservations/{reservation_id}` | Get Reservation *(Auth)* | Reservations (SessionDetailsModal) | INTEGRATED & TESTED |
| API-027 | Customer | POST | `/v1/customer/reservations/{reservation_id}/cancel` | Cancel My Reservation *(Auth)* | Reservations | INTEGRATED & TESTED |
| API-028 | Customer | GET | `/v1/customer/charging-history` | ChargingHistoryItem[] *(Auth)* | ChargingHistory, Profile | INTEGRATED & TESTED |
| API-029 | Customer | GET | `/v1/customer/support-tickets` | SupportTicket[] *(Auth)* | Support | INTEGRATED & TESTED |
| API-030 | Customer | POST | `/v1/customer/support-tickets` | Create Ticket *(Auth)* | Support | INTEGRATED & TESTED |
| API-031 | Customer | POST | `/v1/customer/support-tickets/{ticket_id}/replies` | Reply Ticket *(Auth)* | Support | INTEGRATED & TESTED |
| API-032 | Customer | PATCH | `/v1/customer/support-tickets/{ticket_id}` | Close Ticket *(Auth)* | Support | INTEGRATED & TESTED |
| API-033 | Customer | GET | `/v1/vehicles` | Vehicle[] (src/services/vehicleService.ts) *(Auth)* | Legacy Dashboard (VehicleSelector) | INTEGRATED BUT NOT VERIFIED |
| API-034 | Customer | GET | `/v1/dashboard/summary` | DashboardSummary (src/services/dashboardService.ts) *(Auth)* | Legacy Dashboard | INTEGRATED BUT NOT VERIFIED |
| API-035 | Charging | POST | `/v1/charging/sessions` | Start charging (ChargingSession) *(Auth)* | LiveCharging, Reservations | INTEGRATED & TESTED |
| API-036 | Charging | GET | `/v1/charging/sessions/active` | Live session or null *(Auth)* | LiveCharging, Customer Dashboard | INTEGRATED & TESTED |
| API-037 | Charging | GET | `/v1/charging/sessions/{session_id}` | Get Session *(Auth)* | LiveCharging, ChargingHistory | INTEGRATED & TESTED |
| API-038 | Charging | POST | `/v1/charging/sessions/{session_id}/stop` | Stop and bill (ChargingSummaryData) *(Auth)* | LiveCharging (StopChargingDialog) | INTEGRATED & TESTED |
| API-039 | Wallet & Payments | GET | `/v1/wallet/balance` | Wallet balance (src/services/dashboardService.ts) *(Auth)* | Wallet, Legacy Dashboard | INTEGRATED & TESTED |
| API-040 | Wallet & Payments | GET | `/v1/wallet/transactions` | Ledger (AuthoritativeLedgerRecord[]) *(Auth)* | Wallet | INTEGRATED & TESTED |
| API-041 | Wallet & Payments | GET | `/v1/wallet/statement.csv` | Download the ledger as CSV *(Auth)* | Wallet | INTEGRATED & TESTED |
| API-042 | Wallet & Payments | POST | `/v1/wallet/topup/intents` | Create a top-up order (PaymentIntent) *(Auth)* | PaymentModal (Wallet) | INTEGRATED & TESTED |
| API-043 | Wallet & Payments | POST | `/v1/wallet/topup/confirm` | Confirm a top-up (PaymentVerificationResult); idempotent *(Auth)* | PaymentModal (Wallet) | INTEGRATED & TESTED |
| API-044 | Wallet & Payments | GET | `/v1/wallet/payment-methods` | SavedPaymentMethod[] *(Auth)* | Wallet, PaymentModal | INTEGRATED & TESTED |
| API-045 | Wallet & Payments | POST | `/v1/wallet/payment-methods/cards` | Add Card *(Auth)* | AddPaymentMethodModal, PaymentModal | INTEGRATED & TESTED |
| API-046 | Wallet & Payments | POST | `/v1/wallet/payment-methods/upi` | Add Upi *(Auth)* | AddPaymentMethodModal, PaymentModal | INTEGRATED & TESTED |
| API-047 | Wallet & Payments | POST | `/v1/wallet/payment-methods/netbanking` | Add Netbanking *(Auth)* | AddPaymentMethodModal | INTEGRATED & TESTED |
| API-048 | Wallet & Payments | POST | `/v1/wallet/payment-methods/{method_id}/default` | Set Default Method *(Auth)* | Wallet | INTEGRATED BUT NOT VERIFIED |
| API-049 | Wallet & Payments | DELETE | `/v1/wallet/payment-methods/{method_id}` | Delete Method *(Auth)* | Wallet (ConfirmRemoveModal) | INTEGRATED BUT NOT VERIFIED |
| API-050 | Notifications | GET | `/v1/notifications` | List Notifications *(Auth)* | Notifications, DashboardHeader, AdminNotifications | INTEGRATED & TESTED |
| API-051 | Notifications | POST | `/v1/notifications/{notification_id}/read` | Mark Read *(Auth)* | Notifications | INTEGRATED & TESTED |
| API-052 | Notifications | POST | `/v1/notifications/read-all` | Mark All Read *(Auth)* | Notifications, AdminNotifications | INTEGRATED & TESTED |
| API-053 | Admin | GET | `/v1/admin/dashboard` | AdminDashboardOverview *(Auth)* | AdminDashboard | INTEGRATED & TESTED |
| API-054 | Admin | GET | `/v1/admin/zones` | AdminZone[] *(Auth)* | AdminZones, AdminDashboard, AdminChargingPoints, AdminPricing | INTEGRATED & TESTED |
| API-055 | Admin | POST | `/v1/admin/zones` | Create Zone *(Auth)* | AdminZones, AdminDashboard, AdminChargingPoints, AdminPricing | INTEGRATED & TESTED |
| API-056 | Admin | GET | `/v1/admin/zones/{zone_id}` | Get Zone *(Auth)* | AdminZones | INTEGRATED & TESTED |
| API-057 | Admin | PATCH | `/v1/admin/zones/{zone_id}` | Update Zone *(Auth)* | AdminZones | INTEGRATED & TESTED |
| API-058 | Admin | GET | `/v1/admin/stations` | List Stations *(Auth)* | AdminZones, AdminChargingPoints | INTEGRATED & TESTED |
| API-059 | Admin | POST | `/v1/admin/zones/{zone_id}/stations` | Create Station *(Auth)* | AdminZones | INTEGRATED & TESTED |
| API-060 | Admin | GET | `/v1/admin/charging-points` | AdminChargingPoint[] *(Auth)* | AdminChargingPoints, AdminDashboard | INTEGRATED & TESTED |
| API-061 | Admin | POST | `/v1/admin/charging-points` | Create Point *(Auth)* | AdminChargingPoints, AdminDashboard | INTEGRATED & TESTED |
| API-062 | Admin | GET | `/v1/admin/charging-points/{point_id}` | Get Point *(Auth)* | AdminChargingPoints | INTEGRATED & TESTED |
| API-063 | Admin | PATCH | `/v1/admin/charging-points/{point_id}` | Update Point *(Auth)* | AdminChargingPoints | INTEGRATED & TESTED |
| API-064 | Admin | DELETE | `/v1/admin/charging-points/{point_id}` | Delete Point *(Auth)* | AdminChargingPoints | INTEGRATED & TESTED |
| API-065 | Admin | GET | `/v1/admin/users` | AdminUser[] *(Auth)* | AdminUsers | INTEGRATED & TESTED |
| API-066 | Admin | PATCH | `/v1/admin/users/{user_id}/status` | Set User Status *(Auth)* | AdminUsers | INTEGRATED & TESTED |
| API-067 | Admin | GET | `/v1/admin/vehicles` | AdminVehicle[] *(Auth)* | AdminVehicles, AdminUsers | INTEGRATED & TESTED |
| API-068 | Admin | PATCH | `/v1/admin/vehicles/{vehicle_id}/verify` | Verify Vehicle *(Auth)* | AdminVehicles | INTEGRATED & TESTED |
| API-069 | Admin | GET | `/v1/admin/charging-sessions` | AdminChargingSession[] *(Auth)* | AdminChargingSessions, AdminUsers | INTEGRATED & TESTED |
| API-070 | Admin | POST | `/v1/admin/charging-sessions/{session_id}/stop` | Remote stop by operator *(Auth)* | AdminChargingSessions | INTEGRATED & TESTED |
| API-071 | Admin | POST | `/v1/admin/charging-sessions/{session_id}/refund` | Refund Session *(Auth)* | AdminChargingSessions | INTEGRATED & TESTED |
| API-072 | Admin | GET | `/v1/admin/reservations` | AdminReservation[] *(Auth)* | AdminReservations | INTEGRATED & TESTED |
| API-073 | Admin | POST | `/v1/admin/reservations/{reservation_id}/cancel` | Admin Cancel Reservation *(Auth)* | AdminReservations | INTEGRATED & TESTED |
| API-074 | Admin | GET | `/v1/admin/tariffs` | AdminTariffPlan[] *(Auth)* | AdminPricing | INTEGRATED & TESTED |
| API-075 | Admin | POST | `/v1/admin/tariffs` | Create Tariff *(Auth)* | AdminPricing | INTEGRATED & TESTED |
| API-076 | Admin | PATCH | `/v1/admin/tariffs/{tariff_id}` | Update Tariff *(Auth)* | AdminPricing | INTEGRATED & TESTED |
| API-077 | Admin | DELETE | `/v1/admin/tariffs/{tariff_id}` | Delete Tariff *(Auth)* | AdminPricing | INTEGRATED & TESTED |
| API-078 | Admin | GET | `/v1/admin/wallet-transactions` | AdminWalletTransaction[] *(Auth)* | AdminWalletPayments | INTEGRATED BUT NOT VERIFIED |
| API-079 | Admin | POST | `/v1/admin/wallet-adjustments` | Manual credit/debit (WALLET_ADJUST) *(Auth)* | AdminWalletPayments | INTEGRATED BUT NOT VERIFIED |
| API-080 | Admin | GET | `/v1/admin/field-engineers` | AdminFieldEngineer[] *(Auth)* | AdminMaintenance | INTEGRATED & TESTED |
| API-081 | Admin | PATCH | `/v1/admin/field-engineers/{engineer_id}` | Set Engineer Status *(Auth)* | AdminMaintenance | INTEGRATED & TESTED |
| API-082 | Admin | GET | `/v1/admin/maintenance-tickets` | AdminMaintenanceTicket[] *(Auth)* | AdminMaintenance | INTEGRATED & TESTED |
| API-083 | Admin | POST | `/v1/admin/maintenance-tickets` | Create Ticket *(Auth)* | AdminMaintenance | INTEGRATED & TESTED |
| API-084 | Admin | GET | `/v1/admin/maintenance-tickets/{ticket_id}` | Get Ticket *(Auth)* | AdminMaintenance | INTEGRATED & TESTED |
| API-085 | Admin | PATCH | `/v1/admin/maintenance-tickets/{ticket_id}` | Update Ticket *(Auth)* | AdminMaintenance | INTEGRATED & TESTED |
| API-086 | Admin | POST | `/v1/admin/maintenance-tickets/{ticket_id}/assign` | Assign Ticket *(Auth)* | AdminMaintenance | INTEGRATED & TESTED |
| API-087 | Admin | POST | `/v1/admin/maintenance-tickets/{ticket_id}/notes` | Add Ticket Note *(Auth)* | AdminMaintenance | INTEGRATED & TESTED |
| API-088 | Admin | POST | `/v1/admin/maintenance-tickets/{ticket_id}/resolve` | Resolve Ticket *(Auth)* | AdminMaintenance | INTEGRATED & TESTED |
| API-089 | Admin | GET | `/v1/admin/audit-logs` | AdminAuditLog[] *(Auth)* | AdminAuditLogs | INTEGRATED & TESTED |
| API-090 | Admin | GET | `/v1/admin/reports` | AdminReportsData *(Auth)* | AdminReports | INTEGRATED & TESTED |
| API-091 | Admin | GET | `/v1/admin/reports/sessions.csv` | Export sessions (EXPORT_REPORTS) *(Auth)* | AdminReports, AdminChargingSessions | INTEGRATED & TESTED |
| API-092 | Admin | GET | `/v1/admin/settings` | Get System Settings *(Auth)* | AdminSettings | INTEGRATED & TESTED |
| API-093 | Admin | PUT | `/v1/admin/settings` | Update System Settings *(Auth)* | AdminSettings | INTEGRATED & TESTED |
| API-094 | Admin | GET | `/v1/admin/support-tickets` | List Support *(Auth)* | AdminSupportTickets | INTEGRATED & TESTED |
| API-095 | Admin | POST | `/v1/admin/support-tickets/{ticket_id}/replies` | Reply Support *(Auth)* | AdminSupportTickets | INTEGRATED & TESTED |
| API-096 | Admin | PATCH | `/v1/admin/support-tickets/{ticket_id}` | Update Support *(Auth)* | AdminSupportTickets | INTEGRATED & TESTED |
| API-097 | Roles & Permissions | GET | `/v1/admin/permissions` | PermissionDefinition[] *(Auth)* | AdminRolesPermissions | INTEGRATED & TESTED |
| API-098 | Roles & Permissions | GET | `/v1/admin/roles` | AdminRolePermission[] *(Auth)* | AdminRolesPermissions | INTEGRATED & TESTED |
| API-099 | Roles & Permissions | POST | `/v1/admin/roles` | Create Role *(Auth)* | AdminRolesPermissions | INTEGRATED & TESTED |
| API-100 | Roles & Permissions | GET | `/v1/admin/roles/{role_id}` | Get Role *(Auth)* | AdminRolesPermissions | INTEGRATED & TESTED |
| API-101 | Roles & Permissions | PATCH | `/v1/admin/roles/{role_id}` | Update Role *(Auth)* | AdminRolesPermissions | INTEGRATED & TESTED |
| API-102 | Roles & Permissions | DELETE | `/v1/admin/roles/{role_id}` | Delete Role *(Auth)* | AdminRolesPermissions | INTEGRATED & TESTED |
| API-103 | Roles & Permissions | GET | `/v1/admin/staff` | RoleStaffMember[] *(Auth)* | AdminRolesPermissions | INTEGRATED & TESTED |
| API-104 | Roles & Permissions | PUT | `/v1/admin/staff/{staff_id}/role` | Assign Role *(Auth)* | AdminRolesPermissions | INTEGRATED & TESTED |
| API-105 | Roles & Permissions | PATCH | `/v1/admin/staff/{staff_id}/status` | Set Staff Status *(Auth)* | AdminRolesPermissions | INTEGRATED & TESTED |
| API-106 | Super Admin | GET | `/v1/super-admin/areas` | SuperAdminArea[] *(Auth)* | SuperAdminAreas, SuperAdminContext | INTEGRATED & TESTED |
| API-107 | Super Admin | GET | `/v1/super-admin/admins` | SuperAdminAdmin[] *(Auth)* | SuperAdminAdmins, SuperAdminContext | INTEGRATED & TESTED |
| API-108 | Super Admin | POST | `/v1/super-admin/admins` | Create Admin *(Auth)* | SuperAdminAdmins, SuperAdminContext | INTEGRATED & TESTED |
| API-109 | Super Admin | PATCH | `/v1/super-admin/admins/{admin_id}` | Update Admin *(Auth)* | SuperAdminAdmins | INTEGRATED & TESTED |
| API-110 | Super Admin | PATCH | `/v1/super-admin/admins/{admin_id}/status` | Update Admin Status *(Auth)* | SuperAdminAdmins | INTEGRATED & TESTED |
| API-111 | Super Admin | PUT | `/v1/super-admin/admins/{admin_id}/areas` | Replace the admin's assigned areas *(Auth)* | SuperAdminAdmins | INTEGRATED & TESTED |
| API-112 | Super Admin | GET | `/v1/super-admin/customers` | SuperAdminCustomer[] *(Auth)* | SuperAdminCustomers | INTEGRATED & TESTED |
| API-113 | Super Admin | GET | `/v1/super-admin/transactions` | SuperAdminTransaction[] *(Auth)* | SuperAdminPayments | INTEGRATED & TESTED |
| API-114 | Super Admin | GET | `/v1/super-admin/settlements` | SuperAdminSettlement[] *(Auth)* | SuperAdminSettlements | INTEGRATED & TESTED |
| API-115 | Super Admin | POST | `/v1/super-admin/settlements` | Batch an admin's unsettled collections for a period *(Auth)* | SuperAdminSettlements | INTEGRATED & TESTED |
| API-116 | Super Admin | POST | `/v1/super-admin/settlements/{settlement_id}/verify` | Record the admin's bank transfer (UTR) *(Auth)* | SettlementModal (SuperAdminSettlements) | INTEGRATED & TESTED |
| API-117 | Super Admin | POST | `/v1/super-admin/settlements/{settlement_id}/dispute` | Dispute Settlement *(Auth)* | SettlementModal (SuperAdminSettlements) | INTEGRATED & TESTED |
| API-118 | Super Admin | GET | `/v1/super-admin/dashboard` | SuperAdminDashboardMetrics *(Auth)* | SuperAdminDashboard, SuperAdminContext | INTEGRATED & TESTED |
| API-119 | Super Admin | GET | `/v1/super-admin/audit-logs` | SuperAdminAuditLog[] *(Auth)* | SuperAdminAuditLogs | INTEGRATED & TESTED |
| API-120 | Super Admin | GET | `/v1/super-admin/reports/{report_type}` | Generate a report (JSON, or CSV with ?format=csv) *(Auth)* | SuperAdminReports | INTEGRATED & TESTED |
| API-121 | Charger gateway | POST | `/v1/ocpp/heartbeat` | Heartbeat | AdminOcppGateway | INTEGRATED BUT NOT VERIFIED |
| API-122 | Charger gateway | POST | `/v1/ocpp/meter-values` | Meter Values | AdminOcppGateway | INTEGRATED BUT NOT VERIFIED |
| API-123 | Charger gateway | POST | `/v1/ocpp/status-notification` | Status Notification | AdminOcppGateway | INTEGRATED BUT NOT VERIFIED |
| API-124 | Health | GET | `/health` | Health | AdminSettings, SuperAdminDashboard | INTEGRATED & TESTED |
