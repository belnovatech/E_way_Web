# Missing Backend APIs & Infrastructure Requirements Report

This document lists exact capabilities requested for VoltGrid EV that are **not present in the live backend API (`https://eway-api-33je.onrender.com/v1/openapi.json`)** (backend source code is external to this frontend repository).

## 1. Email Automation Infrastructure (Mandatory Requirement)
No SMTP integration or email trigger endpoints exist in OpenAPI v1:
- **Missing Welcome Email Dispatch**: `POST /v1/auth/verify-otp` and `PATCH /v1/customer/profile` must automatically trigger a transactional welcome email (subject: `"Welcome to VoltGrid EV — Your EV Charging Journey Starts Here!"`) upon initial customer email save, with idempotency tracking (`welcome_email_sent_at`), delivery status (`SENT | FAILED | RETRYING`), and retry queue.
- **Missing Charging Receipt Email Dispatch**: `POST /v1/charging/sessions/{sessionId}/stop` (plus an optional `POST /v1/charging/sessions/{sessionId}/resend-receipt`) should dispatch the billing invoice email to the customer's registered email and return `receiptEmailStatus` in the stop-session response.
- **Required Env/Config**: Backend SMTP/SES/SendGrid credentials (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `FROM_EMAIL`, `SUPPORT_EMAIL`), strictly server-side (never in React).

## 2. Explicit Wallet Pre-Authorization Hold & Automatic Refund Endpoints
- Currently `POST /v1/charging/sessions` accepts `{ chargerId, vehicleId, reservationId }`; there is no separate pre-session wallet hold endpoint or explicit `targetBatteryPercentage` / `estimatedReserveINR` field on `StartIn`.
- **Recommendation**: Accept `targetBatteryPercentage` & `estimatedReserveAmount` on `StartIn`, execute atomic wallet ledger hold (`HOLD`) on start, atomic energy settlement + unused-amount release (`RELEASE`/`REFUND`) on stop, and expose `reservedAmount`, `settledAmount`, and `refundedAmount` in session detail responses.

## 3. Server-Side Charging Threshold Push Notifications & Live Stream
- Backend provides `GET /v1/notifications` and `PATCH /v1/notifications/{id}/read`, but lacks:
  - Server-side OCPP/telemetry evaluator emitting notifications at `15%, 30%, 45%, 60%, 75%, 80%, 90%, 100%` into DB + Push/SMS/Email.
  - WebSocket (`ws://.../v1/charging/sessions/{id}/stream`) or SSE telemetry push (frontend currently polls `GET /v1/charging/sessions/{id}` every 3000ms).

## 4. Super Admin Account Management Additions
- `AdminCreateIn` / `AdminUpdateIn` do not expose granular per-permission arrays, role reassignment, or email updates on `PATCH /v1/super-admin/admins/{adminId}`.
- No `POST /v1/super-admin/admins/{adminId}/reset-password` endpoint exists.
