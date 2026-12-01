# VoltGrid EV — Missing & Recommended Backend APIs

## 1. Overview
During the comprehensive audit and real-world backend API integration of the VoltGrid EV platform against the Swagger OpenAPI specification (`https://eway-api-33je.onrender.com/v1/openapi.json`), the following missing endpoints and architectural enhancements were identified.

---

## 2. Identified Backend Missing Endpoints

### 1. Direct Public Email Dispatch API
- **Suggested Endpoint**: `POST /v1/charging/sessions/{id}/email-receipt`
- **Current Behavior**: The backend records the session data and stops the session, but does not expose a dedicated endpoint to trigger an asynchronous email dispatch (e.g. via AWS SES or SendGrid) to the customer's email.
- **Frontend Mitigation**: VoltGrid EV generates the official 18-parameter fiscal invoice client-side via `receiptEmailService.ts`, persists the receipt in the local audit ledger, and prepares the receipt for download/print.
- **Backend Schema Proposal**:
  ```json
  POST /v1/charging/sessions/{id}/email-receipt
  {
    "recipientEmail": "driver@voltgridev.com",
    "includeTaxBreakdown": true
  }
  ```

### 2. Global Chargers Collection Endpoint
- **Current Behavior**: Requesting `GET /v1/chargers` returns `404 Not Found`.
- **Current Workaround**: Frontend must query `GET /v1/stations/{station_id}/chargers` or `GET /v1/admin/charging-points`.
- **Backend Proposal**: Implement a top-level `GET /v1/chargers` with optional filters (`?status=available&power_min=60`) to allow global charger discovery across all zones without requiring multi-station queries.

### 3. Server-Sent Events (SSE) or WebSocket Telemetry Stream
- **Current Behavior**: Real-time telemetry during active charging requires client-side HTTP polling of `GET /v1/charging/sessions/{id}` every 3,000ms.
- **Backend Proposal**: Introduce a lightweight SSE endpoint (`GET /v1/charging/sessions/{id}/stream`) or WebSocket gateway to push SOC milestones and power fluctuations to clients without repetitive polling overhead.

### 4. Admin Direct Password Reset by Super Admin
- **Suggested Endpoint**: `POST /v1/super-admin/admins/{id}/reset-password`
- **Current Behavior**: Super Admin can onboard operations admins (`POST /v1/super-admin/admins`), but modifying an admin's password currently requires the admin to use the generic change-password endpoint.
