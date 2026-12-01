# Wallet Balance, Reservation, Settlement & Receipt Integrity Report

## 1. Authoritative Wallet Architecture
- All customer wallet balances and ledger entries use backend endpoints:
  - `GET /v1/wallet/balance` (`walletApiService.getBalance`)
  - `GET /v1/wallet/transactions` (`walletApiService.getTransactions`)
  - `POST /v1/wallet/topup` (`walletApiService.topup`)
- `authoritativeWalletService` (`src/services/walletService.ts`) disables silent local mock mutations unless `ENV.IS_DEMO_MODE` is true (`.env` sets `VITE_ENABLE_DEMO_MODE=false`).

## 2. Charging Reservation, Settlement & Double-Submission Safety
- `chargingApiService.startSession` & `stopSession` send deterministic `Idempotency-Key` headers plus client-side `startInFlight` / `stopInFlight` locks in `chargingSessionService.ts` to prevent duplicate session creation or double billing on double-clicks.
- Note on backend wallet hold semantics: `/v1/charging/sessions` accepts `{ chargerId, vehicleId, reservationId }`; any wallet hold/debit and post-stop settlement/refund happens server-side on `POST /v1/charging/sessions` and `POST /v1/charging/sessions/{id}/stop`. The frontend immediately re-queries `authoritativeWalletService.syncFromBackend()` after both `startSession` and `stopSession` so displayed wallet balances strictly reflect backend state.

## 3. Charging History & Email Receipt Accuracy
- **Files**: `src/pages/Customer/ChargingHistory/ChargingHistory.tsx`, `src/services/receiptEmailService.ts`, `src/components/ReceiptModal/ReceiptModal.tsx`
- Removed fabricated fallback constants (`18.5 kWh`, `₹222`, `₹500`, `'Tata Nexon EV'`, `'National EV Network Point'`) from `ChargingHistory.handleViewReceipt`. Receipts now derive values solely from backend history fields, authoritative wallet balance, and authenticated customer profile.
- Replaced false `deliveryStatus: 'SENT'` with `'PENDING_BACKEND_SMTP'` whenever backend confirmation of email dispatch is unavailable, so users see an accurate downloadable/printable invoice summary without misleading claims that an external email was sent.
