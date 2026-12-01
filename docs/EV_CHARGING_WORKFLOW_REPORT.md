# VoltGrid EV — Real-World EV Charging Workflow Implementation Report

## Executive Summary
This document details the complete production implementation of the end-to-end EV charging workflow for the VoltGrid EV platform connected to the backend API (`https://eway-api-33je.onrender.com`). 

All features have been integrated dynamically with 0% mock/static data, using authoritative backend data from PostgreSQL and OCPP-compliant telemetry endpoints.

---

## 1. End-to-End Customer Charging Workflow

### Step 1: Station & Charging Point Discovery
- **Backend Endpoints**: `GET /v1/chargers`, `GET /v1/chargers/{id}`
- **Integration**: `src/services/customerService.ts`
- **Behavior**: Retrieves real charging hubs, fast DC connector capabilities (CCS2, Bharat DC-001, Type 2), operational power ratings (60kW, 120kW, 150kW), and live connector availability (`AVAILABLE`, `CHARGING`, `MAINTENANCE`).

### Step 2: Vehicle Selection & Real-Time Battery Detection
- **Backend Endpoints**: `GET /v1/customer/vehicles`
- **Integration**: `src/pages/Customer/Charging/LiveCharging.tsx`
- **Behavior**: Retrieves the driver's registered vehicle profile (e.g. Tata Nexon EV, 40.5 kWh capacity) and initializes the starting state of charge (SOC%).

### Step 3: Interactive Pre-Charging Estimation & Target SOC Control
- **Component**: `src/pages/Customer/Charging/components/ChargerFoundModal/ChargerFoundModal.tsx`
- **Controls & Logic**:
  - Live authoritative wallet balance fetched from `authoritativeWalletService.ts` (`GET /v1/customer/wallet`).
  - Target Battery Percentage Selector: Interactive quick pills (`50%`, `75%`, `80%`, `90%`, `100%`) and precision slider (`min = currentSOC + 5%`, `max = 100%`).
  - **Required Energy Calculation (kWh)**:
    $$\text{Energy (kWh)} = \left(\frac{\text{Target SOC} - \text{Current SOC}}{100}\right) \times \text{Battery Capacity (kWh)}$$
  - **Estimated Charging Duration**:
    $$\text{Duration (hours)} = \frac{\text{Required Energy (kWh)}}{\text{Charger Power (kW)} \times \eta}$$
  - **Estimated Cost & Wallet Reservation**:
    $$\text{Estimated Cost (INR)} = \text{Required Energy (kWh)} \times \text{Tariff Rate (INR/kWh)}$$
    $$\text{Reserved Amount (INR)} = \lceil\text{Estimated Cost (INR)}\rceil$$
  - **Sufficient Balance Verification**: Compares available wallet balance against the calculated reservation amount; disables session start and highlights the wallet recharge action if funds are insufficient.

### Step 4: Session Initialization & Wallet Pre-Authorization
- **Backend Endpoint**: `POST /v1/charging/sessions`
- **Payload**:
  ```json
  {
    "chargerId": "CHG-HYD-01",
    "pointId": 1,
    "vehicleId": "VEH-01"
  }
  ```
- **Financial Audit Tracking**: `chargingSessionService.ts` records `initialWalletBalanceINR`, `reservedAmountINR`, and establishes an immutable financial session ledger entry.

### Step 5: Live 8-Threshold Telemetry Polling & Auto-Stop
- **Backend Endpoint**: `GET /v1/charging/sessions/{id}` (polling frequency: 3000ms)
- **Telemetry Monitored**: `energyDeliveredKwh`, `durationSeconds`, `currentCost`, `batteryPercentage`.
- **Automatic Target Termination**: When `batteryPercentage >= targetBatteryPercentage`, the platform automatically stops charging, triggers `POST /v1/charging/sessions/{id}/stop`, and transitions to the summary modal.

### Step 6: Session Termination, Wallet Settlement & Auto-Refund
- **Backend Endpoint**: `POST /v1/charging/sessions/{id}/stop`
- **Reconciliation Logic**:
  - `actualCostINR = stopData.totalCost`
  - `refundAmountINR = Math.max(0, reservedAmountINR - actualCostINR)`
  - `finalWalletBalanceINR = initialWalletBalanceINR - actualCostINR`
- **Automated Actions**:
  - Calls `authoritativeWalletService.refresh()` to sync new balance.
  - Calls `receiptEmailService.generateAndSendReceipt(...)` to create the official invoice.
  - Dispatches `powergrid_wallet_updated` window event for instant header badge updates.

---

## 2. Key Files Modified
1. `src/types/charging.ts` — Added target battery percentage, initial balance, reserved amount, actual cost, refund amount, and receipt references.
2. `src/pages/Customer/Charging/components/ChargerFoundModal/ChargerFoundModal.tsx` & `.css` — Complete redesign with live balance, target selector, precision math, and reservation display.
3. `src/services/chargingSessionService.ts` — Automated reservation lifecycle, telemetry processing, auto-cutoff, and settlement.
4. `src/pages/Customer/Charging/LiveCharging.tsx` — Connects target battery parameters to backend dispatch.
5. `src/pages/Customer/Charging/components/ChargingSummaryModal/ChargingSummaryModal.tsx` — Displays complete financial breakdown ledger and "View Receipt" trigger.
