# Dynamic Data Verification Report

All customer charging, wallet, station discovery, vehicle, and session flows strictly use live backend data or clear empty/error states:

| Surface | Previous Fallback / Mock | Updated Real-Data Behavior |
| :--- | :--- | :--- |
| **CustomerLayout Profile** | `'usr_bala_01'`, `'Bala Krishna'`, `'8074407557'`, `walletBalance: 1250`, `unreadCount: 2` | Initialized from `authService.getStoredSession().user` (`0` / `''` when absent) and hydrated via `GET /v1/customer/profile` & `GET /v1/notifications`. |
| **CustomerLogin** | Default phone `'8074407557'` | Starts blank `''` with standard validation. |
| **QRScannerService** | `KNOWN_CHARGERS_CATALOG`, `getDefaultCharger()` (`AP-Z01-CP01`) | Removed completely; validates exclusively against `GET /v1/chargers/{ref}/validate`. |
| **QRScannerModal** | Hardcoded `'AP-Z01-CP01'` preset fallback & placeholder | Populates quick presets strictly from live `available` chargers returned by `GET /v1/stations`. |
| **ChargerFoundModal** | Dummy `'veh_def'` vehicle, silent `'40.5 kWh'` / `'20%'` / `'60 kW'` / `'₹12'` illusions | Requires registered backend vehicle; uses real `batteryCapacityKWh`, `powerKw`, `ratePerKwh`, and confirmed `GET /v1/wallet/balance`; distinguishes user-entered SoC & estimated costs from confirmed values. |
| **LiveCharging** | Default `40 kWh` / `60 kW` in remaining-time estimate | Computes remaining time only when real telemetry includes capacity and power; polls `GET /v1/charging/sessions/{id}` and surfaces sync errors + Retry. |
| **ChargingSummaryModal** | Arbitrary `* 1.2` reserved estimate & `'EV Driver'` receipt name | Uses actual `reservedAmountINR`, backend `totalCost`, synced `walletRemaining`, and `useAuth().user` profile. |
| **Reservations / SessionDetailsModal** | Hardcoded `'CH-028'`, `'Andhra Pradesh'`, `'Tata Nexon EV'`, `'AP 16 BK 1204'`, `60`, `12` | Validates reserved charger via `qrScannerService.validateCharger` before starting; removes fabricated fallback vehicle/plate strings. |
| **AdminChargingSessions & Audit** | `'Bala Krishna'` fallback, mock `'Ravi Kumar Varma'` audit seed | Neutral `'EV Driver'` / `'—'` placeholders; empty initial local audit array (`[]`) paired with real `GET /v1/super-admin/audit-logs`. |
