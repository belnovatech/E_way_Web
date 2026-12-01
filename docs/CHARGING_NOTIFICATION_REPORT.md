# Charging Progress Threshold Notifications Report

## 1. Implemented Thresholds
`chargingNotificationService` (`src/services/chargingNotificationService.ts`) evaluates live telemetry State-of-Charge (`batteryPercentage`) during an active session and triggers notifications once per session for each crossed threshold:
- **15%, 30%, 45%, 60%, 75%, 80%, 90%, 100%**
- When charging starts (`chargingSessionService.startSession`) and on every telemetry poll (`GET /v1/charging/sessions/{id}`), thresholds crossed up to the real backend battery SoC are emitted once (deduplicated per `sessionId:threshold`).
- If any notifications are emitted, `notificationsApiService.getNotifications({ limit: 20 })` refreshes server-side notifications cleanly.

## 2. Clean Notification UI & Backend Note
- Removed fake hardcoded fallback `?? 2` unread count on `Dashboard.tsx`.
- **Backend Limitation**: `/v1/openapi.json` supports `GET /v1/notifications` and `PATCH /v1/notifications/{id}/read`, plus `PATCH /v1/notifications/read-all`, **but does not provide a `POST /v1/notifications` creation endpoint or WebSocket/SSE push channel**. Therefore, threshold events generated during live frontend polling are stored locally in session state and synchronized with `GET /v1/notifications`; cross-device push/SMS/email alerts require backend threshold triggers (documented in `docs/MISSING_BACKEND_APIS.md`).
