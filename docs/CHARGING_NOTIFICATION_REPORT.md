# VoltGrid EV — Live 8-Threshold Telemetry Notification Engine Report

## 1. Overview
The VoltGrid EV telemetry notification engine monitors live charging progress and issues authoritative notifications at eight specific battery percentage milestones:
$$\{15\%, 30\%, 45\%, 60\%, 75\%, 80\%, 90\%, 100\%\}$$

---

## 2. Threshold Matrix & Notification Payload

| Threshold | Severity / Tone | Notification Title | Message Template |
|---|---|---|---|
| **15%** | Info | `Charging Initialized · 15%` | "Your vehicle has reached 15% charging. Energy delivery is stable." |
| **30%** | Progress | `Charging Progress · 30%` | "Your vehicle has reached 30% charging." |
| **45%** | Progress | `Charging Progress · 45%` | "Your vehicle has reached 45% charging. Approaching half capacity." |
| **60%** | Progress | `Charging Progress · 60%` | "Your vehicle has reached 60% charging." |
| **75%** | Optimal | `Charging Progress · 75%` | "Your vehicle has reached 75% charging. Ideal for everyday commute." |
| **80%** | Recommended | `Optimal Battery Level · 80%` | "Your vehicle has reached 80%. Recommended for battery longevity." |
| **90%** | Warning | `Almost Charged · 90%` | "Your vehicle has reached 90%. Your vehicle is almost charged." |
| **100%** | Success | `Charging Completed · 100%` | "Charging completed successfully. Full range unlocked. Please disconnect connector." |

---

## 3. Deduplication & Persistence Architecture

### Prevention of Notification Spam
Because telemetry polling occurs continuously every 3,000 milliseconds from `GET /v1/charging/sessions/{id}`, a vehicle may report 75% across multiple consecutive polls.
- **Deduplication Set**: The service maintains an in-memory `Map<sessionId, Set<number>>`.
- **Atomic Registration**: When a telemetry poll satisfies $\text{batteryPercentage} \ge T$ and $T \notin \text{notifiedSet}$:
  1. $T$ is immediately added to $\text{notifiedSet}$.
  2. The notification object is generated and committed to local persistence ledger (`vg_telemetry_notifications_v1`).
  3. `notifiedSet` is mirrored to `localStorage` (`vg_notified_thresholds_v1`) to prevent re-triggering across browser refreshes.

### Multi-Tab Event Synchronization
Whenever a new milestone notification is generated:
1. `window.dispatchEvent(new CustomEvent('powergrid_notifications_updated'))` fires.
2. `src/components/customer/CustomerHeader/CustomerHeader.tsx` updates its unread count pill instantly.
3. `src/pages/Customer/Notifications/Notifications.tsx` automatically displays the new notification in the Customer Notifications ledger.

---

## 4. Automatic Cutoff at Target SOC
In addition to threshold notification dispatch, `chargingSessionService.ts` checks:
$$\text{batteryPercentage} \ge \text{targetBatteryPercentage}$$
When true:
1. An audio/visual alert is fired.
2. `stopSession(sessionId)` is immediately triggered.
3. The connector disconnect sequence commences and wallet funds are reconciled.
