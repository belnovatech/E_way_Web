# Customer Registration & Automatic Welcome Email Report

## 1. Customer Login New-Account Entry Point
- **File**: `src/pages/Login/Login.tsx` & `src/pages/Login/Login.css`
- Added `"New to VoltGrid EV? Create a New Account"` directly below the **Send OTP to Mobile** button inside `{activeTab === 'customer'}` so it never appears on Operations Admin or Super Admin login tabs.
- Clicking `"Create a New Account"` navigates cleanly to `/register`.

## 2. Dedicated Customer Registration Flow (`/register`, `/auth/register`)
- **Files**: `src/pages/Auth/CustomerRegister/CustomerRegister.tsx`, `src/pages/Auth/CustomerRegister/CustomerRegister.css`, `src/routes/AppRoutes.tsx`, `src/utils/validation.ts`
- **Collected Fields**:
  - Country Code (`+91`, `+1`, `+44`, etc.)
  - Full Name (`validateFullName` — letters, length, format)
  - Mobile Number (`validateMobileNumber` — 10-digit Indian mobile validation with `+91`)
  - Email Address (`validateEmail` — mandatory; used for invoices/receipts and account communication)
  - Preferred City (station discovery region)
- **Backend Flow**:
  1. Validates all fields client-side before network calls.
  2. Requests OTP via `POST /v1/auth/send-otp` (`role: 'customer'`).
  3. Verifies OTP via `POST /v1/auth/verify-otp`.
  4. Handles existing registered accounts transparently (if returning user already has a saved email & name, informs the user instead of overwriting silently).
  5. Persists full name, required email, and city via `PATCH /v1/customer/profile` (handles duplicate email/phone backend HTTP errors via `ApiError`).
  6. Fetches authoritative customer profile via `GET /v1/customer/profile`, updates `AuthContext`, and renders the registration success screen with real fetched fields.

## 3. Automatic Welcome Email Status & Backend Gap
- **Current Backend Inspection (`/v1/openapi.json`)**:
  - Neither `POST /v1/auth/verify-otp` nor `PATCH /v1/customer/profile` declares a welcome-email dispatch response flag or SMTP status field, and no `/v1/notifications/welcome-email` or `/v1/emails/*` endpoint exists in the backend schema.
- **Honest UI Behavior**:
  - Per strict non-simulation rules, the frontend **never stores SMTP secrets** and **never falsely claims a welcome email was delivered**.
  - On registration success, `CustomerRegister.tsx` honestly notes that the email address is saved on the backend profile for billing/communication, while automated backend SMTP welcome-email dispatch requires backend configuration (documented in `docs/MISSING_BACKEND_APIS.md`).
