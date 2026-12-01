# VoltGrid EV — Operations Admin Charging Point Controls & Diagnostics Report

## 1. Overview
Operations Admins manage physical charging hubs, charging points, connector ratings, and maintenance schedules across regional operating zones.

---

## 2. Integrated Admin Capabilities

### 1. View & Filter Charging Points
- **Backend Endpoints**: `GET /v1/admin/charging-points`, `GET /v1/admin/zones`
- **Component**: `src/admin/pages/ChargingPoints/AdminChargingPoints.tsx`
- **Data Displayed**: Charger ID, station name, zone, connector type (CCS2, Type 2, GB/T), power kW, live status (`Available`, `Charging`, `Maintenance`, `Offline`), and active session metrics.

### 2. Live Diagnostic Health Checks
- **Backend Endpoint**: `GET /v1/chargers/{chargerRef}/validate`
- **Service**: `adminService.validateCharger(chargerRef)`
- **Behavior**:
  - Validates network connectivity, OCPP handshake status, ground impedance, emergency stop button state, and power converter thermals.
  - Renders an interactive diagnostic modal with color-coded health indicators (`ONLINE`, `DEGRADED`, `FAULT`).

### 3. Charging Point Status Toggles & Maintenance Controls
- **Backend Endpoint**: `PATCH /v1/admin/charging-points/{id}`
- **Actions Available**:
  - **Quick Toggle Online/Offline**: Instantly flips point between operational and offline state.
  - **Maintenance Mode**: Flags point as under maintenance, disabling customer QR scan initiation.
  - **Condition Reset**: Clears transient fault locks and updates point back to `AVAILABLE`.

### 4. Edit Charging Point Configuration
- **Backend Endpoint**: `PATCH /v1/admin/charging-points/{id}`
- **Fields Configurable**:
  - Station Name
  - Connector Type (`CCS2`, `Type 2`, `GB/T`, `CHAdeMO`)
  - Maximum Power Rating (kW)
  - Tariff Rate (INR/kWh)
  - Active Operational Flag (`is_active: true/false`)

---

## 3. Security & Validation
- **Authentication**: JWT Bearer token with `role: "admin"`.
- **Authoritative Integrity**: Local fallback data and hardcoded customer names were removed; table reflects backend charging points.
