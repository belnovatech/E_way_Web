# Charging Flow, Confirm & Reserve Button Fix & Live Charging Report

## 1. Root Causes Identified for Start Charging Button Failure
1. **Unprotected Double-Clicks & Silent Async Errors**: `ChargerFoundModal.tsx` had no `isStarting` lock and no inline error banner, while `LiveCharging.tsx` and `Reservations.tsx` lacked `try/catch` around `startSession()`.
2. **Invalid Fallback Vehicle ID (`veh_def`)**: `ChargerFoundModal` previously fabricated a dummy vehicle `'veh_def'` when no vehicle was loaded, causing `Number('veh_def') === NaN` -> `vehicleId: null` / invalid request on `POST /v1/charging/sessions`.
3. **Hardcoded Offline Preset Charger in `QRScannerModal`**: Preset button used `AP-Z01-CP01`, which is `offline` in the live database (`GET /v1/chargers/AP-Z01-CP01/validate` returns `{"success": false}`).
4. **Missing Parameter Forwarding & Session Route**: `Reservations.handleConfirmStartCharging` ignored `{ targetBatteryPercentage, amountToReserve }` from `ChargerFoundModal` and `AppRoutes.tsx` lacked `/customer/charging/:sessionId`.
5. **Visual Modal Scrollbar Leak**: `ChargerFoundModal.css` allowed native bright white vertical scrollbar strip inside the dark modal container (`scrollbar-color` unset).

## 2. Implemented Authoritative Workflow
1. Customer selects station (`FindChargers` / `Dashboard`) -> available connector (`StationDetailsDrawer` `⚡ Charge Now`) OR scans/selects a live available charger in `QRScannerModal`.
2. `ChargerFoundModal` syncs real wallet balance (`authoritativeWalletService.syncFromBackend()`), requires a valid registered vehicle, allows adjustable current SoC (clearly labeled) and target SoC, displays required kWh, duration estimate, cost estimate (incl. 18% GST), and wallet reservation summary, and fixes the dark modal scrollbar (`scrollbar-width: thin; scrollbar-color: rgba(148,163,184,0.35) transparent`).
3. Clicking **Confirm & Reserve** engages `localSubmitting` + `isStarting` button disable, sends `POST /v1/charging/sessions` with an `Idempotency-Key` header via `chargingApiService.startSession`, and awaits authoritative backend confirmation (`isSessionLive(started.status)`).
4. **Strict Failure Guard**: If backend rejects, returns non-live status, or fails wallet validation, the app stays on the confirmation modal, releases the lock, and displays the exact backend error — never navigating to fake charging.
5. On confirmed start, navigates to `/customer/charging/${newSession.sessionId}`.

## 3. Live Charging Screen & Stop Settlement
- `LiveCharging.tsx` reads `:sessionId` via `useParams()`, removes the duplicate `syncActiveSession()` call, polls `GET /v1/charging/sessions/{id}` every 3000ms alongside timestamp-based elapsed seconds, and displays:
  - Session ID, Station Name, Charger ID, Live Status badge
  - Vehicle Name & Plate, Current SoC -> Target SoC (`%`), Start Time, Est. Remaining Time
  - Energy Delivered (`kWh`), Active Power (`kW`), Elapsed Duration, Current Cost, Tariff Rate (`₹/kWh`), and Wallet Remaining.
- Clicking **Stop Charging** opens `StopChargingDialog` (with `isStopping` lock & error alert) -> calls `POST /v1/charging/sessions/{id}/stop` -> refreshes wallet via `syncFromBackend()` -> shows `ChargingSummaryModal` & honest receipt.
