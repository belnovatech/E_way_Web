# Start Charging Error — Root Cause Investigation Report

## 1. Exact Failing Behaviors Identified
Clicking **"Confirm & Reserve"** / **"Start Charging"** failed across two critical layers verified against the live backend (`https://eway-api-33je.onrender.com`) and deployed Vercel origin (`https://voltgrid-ev.vercel.app/`):

### Root Cause 1 — Unwrapped `{ success, data }` Validation Envelope (`stationsApiService.validateCharger` -> `qrScannerService.validateCharger`)
- **API Endpoint**: `GET /v1/chargers/{charger_ref}/validate`
- **Actual Backend Response** (live observed for `AP-Z01-CP02`):
  ```json
  {
    "success": true,
    "data": {
      "chargerId": "AP-Z01-CP02",
      "chargerDbId": "2",
      "stationId": "1",
      "stationName": "Vijayawada Central Hub",
      "location": "MG Road, Vijayawada, Vijayawada",
      "connectorType": "CCS2",
      "powerKw": 120.0,
      "ratePerKwh": 12.0,
      "isAvailable": true,
      "statusText": "Ready to charge"
    }
  }
  ```
- **Bug**: `applyResponseInterceptor` returns the raw JSON body directly without unwrapping `.data`. Because `stationsApiService.validateCharger` returned that raw outer envelope typed as `ChargerQRPayload`, `data.chargerId` was `undefined`, `data.isAvailable` was `undefined`, and `data.ratePerKwh` was `undefined`.
- **Effect**: When clicking **Confirm & Reserve**, `chargingSessionService.startSession` called `POST /v1/charging/sessions` with `chargerId: undefined` (omitted by `JSON.stringify`), causing FastAPI to reject with **`422 Unprocessable Entity` (`body.chargerId: Field required`)**. Even offline charger `AP-Z01-CP01` (`{"success":false,"data":{...,"isAvailable":false}}`) slipped through QR validation because `data.isAvailable === false` evaluated `undefined === false` (`false`).

### Root Cause 2 — Backend CORS Rejection for Production Vercel Origin
- **Live CORS Preflight Check** (`OPTIONS https://eway-api-33je.onrender.com/v1/charging/sessions`):
  - `Origin: https://voltgrid-ev.vercel.app` -> **`HTTP 400 -> Disallowed CORS origin`**
  - `Origin: http://localhost:5173` (with `authorization,content-type,idempotency-key`) -> **`HTTP 200 | Access-Control-Allow-Origin: http://localhost:5173 | Access-Control-Allow-Headers: authorization,content-type,idempotency-key`**
- **Effect**: Browser preflight requests from `https://voltgrid-ev.vercel.app` to `https://eway-api-33je.onrender.com` are rejected by the FastAPI CORS middleware until `https://voltgrid-ev.vercel.app` is added to the backend's allowed origins.

### Root Cause 3 — Frontend Flow, State & Validation Defects (Fixed)
1. `ChargerFoundModal` previously fabricated a dummy fallback vehicle ID (`'veh_def'`), which evaluated `Number('veh_def') === NaN -> null`, sending `vehicleId: null` on session start.
2. `ChargerFoundModal` had no `isStarting` button disable/loading lock (allowing double submissions) and no inline error banner.
3. `QRScannerModal` included hardcoded offline `AP-Z01-CP01` preset and `qrScannerService` held a static `KNOWN_CHARGERS_CATALOG`.
4. `Reservations.handleConfirmStartCharging` dropped `{ targetBatteryPercentage, amountToReserve }` and navigated blindly without a `/customer/charging/:sessionId` route or `try/catch`.
5. `ChargerFoundModal` / `LiveCharging` checked `err.message` instead of `ApiError.userMessage`, which could display technical labels like `"Request timed out"` instead of safe user messages.

## 2. Corrected Request Contract
- **Endpoint**: `POST https://eway-api-33je.onrender.com/v1/charging/sessions`
- **Headers**:
  - `Authorization: Bearer <token>`
  - `Content-Type: application/json`
  - `Idempotency-Key: vg-start-<chargerId>-<vehicleId>-<bucket>`
- **Schema (`StartIn`)**:
  ```json
  {
    "chargerId": "AP-Z01-CP02",
    "vehicleId": 10,
    "reservationId": null
  }
  ```

## 3. Backend Action Required (External FastAPI Repo)
1. Add `https://voltgrid-ev.vercel.app` (and any active preview domain) to the backend's FastAPI `CORSMiddleware` `allow_origins` / `CORS_ORIGINS` setting on Render (`eway-api-33je.onrender.com`).
2. Optionally extend `StartIn` and `POST /v1/wallet/...` to accept `targetBatteryPercentage` / `estimatedReserveINR` and execute explicit pre-session wallet hold + automatic stop-settlement refund metadata in API responses (`docs/MISSING_BACKEND_APIS.md`).
