# VoltGrid EV — Customer Email Profile & Automated Charging Receipt Engine Report

## 1. Overview
The automated charging receipt and invoice generation engine creates an official, fiscal-grade tax invoice upon the completion of every EV charging session.

---

## 2. Customer Email Profile Integration
- **Backend Endpoints**: `GET /v1/customer/profile`, `PATCH /v1/customer/profile`
- **Validation**:
  - Full email regex validation (`^[^\s@]+@[^\s@]+\.[^\s@]+$`).
  - Real-time profile state persistence in PostgreSQL database.
  - If a driver has not added an email to their profile, the UI highlights an inline notice allowing them to add one immediately.

---

## 3. The 18 Essential Invoice Fields
Every generated receipt includes the following 18 audit parameters:

1. **Receipt ID / Serial Number**: Unique sequential identifier (e.g., `RCP-20261128-4410`).
2. **Transaction Reference**: Unique immutable financial reference (e.g., `TXN-EWAY-1-LXB5K`).
3. **Session ID**: Internal charging session reference.
4. **Issue Timestamp**: Exact RFC-3339 date and time of completion.
5. **Customer Name**: Full legal name of driver.
6. **Customer Email**: Delivery email address.
7. **Customer Phone**: Authenticated mobile phone (+91).
8. **Station Name**: Name of charging hub (e.g., `Vijayawada Central Hub`).
9. **Physical Location**: Address and geographic zone.
10. **Charger ID & Gun**: Hardware connector reference (e.g., `AP-Z01-CP01 · Gun 1`).
11. **Vehicle Model & Plate**: Registered EV profile (e.g., `Tata Nexon EV · AP09AB1234`).
12. **Initial Battery SOC%**: Battery percentage at start.
13. **Final Battery SOC%**: Battery percentage reached at stop.
14. **Delivered Energy (kWh)**: Total kilowatt-hours metered.
15. **Energy Tariff (INR/kWh)**: Applicable rate per unit.
16. **Duration (Formatted & Seconds)**: Total charging time.
17. **Full Financial Reconciliation Ledger**:
    - Initial Wallet Balance
    - Pre-Session Reserved Amount
    - Actual Billed Cost
    - Automatic Refund Amount
    - Final Reconciled Wallet Balance
18. **GST & Tariff Tax Split**: Base energy cost, central/state taxes, and network service fees.

---

## 4. User Interaction & Export
- **Components**:
  - `src/components/ReceiptModal/ReceiptModal.tsx` & `.css`
  - `src/services/receiptEmailService.ts`
  - Integrated into `ChargingSummaryModal.tsx` (immediately after session stop).
  - Integrated into `ChargingSessionCard.tsx` (accessible anytime from Charging History).
- **Export & Print**: Native `window.print()` styling optimized for A4 paper and PDF invoice generation.
