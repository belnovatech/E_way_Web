# VoltGrid EV — Authoritative Wallet Settlement & Auto-Refund Architecture Report

## 1. Overview
The VoltGrid EV wallet operates on an authoritative financial reservation model. To prevent uncollateralized or negative balance charging runs, customer funds are pre-authorized (reserved) before the charging station connector energizes, and reconciled immediately upon session conclusion.

---

## 2. Mathematical Reservation & Settlement Engine

### Phase 1: Pre-Authorization (Reservation)
Before `POST /v1/charging/sessions` is invoked:
1. Current vehicle battery state ($SOC_{\text{current}}$) and target battery state ($SOC_{\text{target}}$) are captured.
2. Battery capacity in kilowatt-hours ($C_{\text{battery}}$) is retrieved from vehicle telemetry.
3. Required charging energy is computed:
   $$E_{\text{req}} = \left(\frac{SOC_{\text{target}} - SOC_{\text{current}}}{100}\right) \times C_{\text{battery}}$$
4. Energy tariff ($R_{\text{tariff}}$) is applied to estimate cost:
   $$\text{Cost}_{\text{est}} = E_{\text{req}} \times R_{\text{tariff}}$$
5. Reserved escrow amount is set:
   $$A_{\text{reserve}} = \lceil\text{Cost}_{\text{est}}\rceil$$
6. **Balance Gate**: If $B_{\text{available}} < A_{\text{reserve}}$, session start is blocked with an explicit warning prompting the driver to top up their wallet.

### Phase 2: Live Tracking & Escrow Holding
- While the session status is `CHARGING`, the reserved amount remains allocated to the session.
- Live telemetry from `GET /v1/charging/sessions/{id}` continuously tracks:
  - Consumed energy ($E_{\text{del}}$)
  - Current cost accrual ($\text{Cost}_{\text{curr}}$)

### Phase 3: Final Settlement & Automatic Refund
Upon session stop (either manually triggered or auto-stopped at target SOC):
1. Backend response provides actual energy delivered and final billed cost:
   $$A_{\text{actual}} = \text{stopData.totalCost}$$
2. Unused reserved funds are automatically calculated for refund:
   $$A_{\text{refund}} = \max(0, A_{\text{reserve}} - A_{\text{actual}})$$
3. Customer wallet balance is finalized:
   $$B_{\text{final}} = B_{\text{initial}} - A_{\text{actual}}$$

---

## 3. Real Example Scenario

| Metric | Value |
|---|---|
| Vehicle | Tata Nexon EV (40.5 kWh pack) |
| Starting Battery SOC | 68% |
| Target Battery SOC | 90% |
| Energy Required | 8.91 kWh |
| Tariff Rate | ₹15.00 / kWh |
| Estimated Charging Cost | ₹133.65 |
| **Amount Reserved from Wallet** | **₹134.00** |
| Customer Initial Wallet Balance | ₹2,000.00 |
| Available Balance During Session | ₹1,866.00 |
| Actual Energy Delivered at Stop | 7.50 kWh |
| Actual Session Cost | ₹112.50 |
| **Automatic Refund to Wallet** | **₹21.50** |
| **Final Customer Wallet Balance** | **₹1,887.50** |

---

## 4. Frontend Implementation & State Consistency
- **Authoritative Service**: `src/services/authoritativeWalletService.ts`
  - Fetches live wallet via `GET /v1/customer/wallet`.
  - Dispatches `powergrid_wallet_updated` window event on every settlement.
- **Session Audit Fields**:
  - `initialWalletBalanceINR`
  - `reservedAmountINR`
  - `actualCostINR`
  - `refundAmountINR`
  - `finalWalletBalanceINR`
  - `transactionReference`
- **User Interface**: `ChargingSummaryModal.tsx` renders a dedicated **Wallet Settlement & Automatic Refund Ledger** showing Initial Balance, Reserved Amount, Actual Cost, Refunded Amount, and Final Balance in green highlight.
