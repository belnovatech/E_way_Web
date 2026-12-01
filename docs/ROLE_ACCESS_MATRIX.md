# VoltGrid EV — Role Access & Security Matrix

**Platform**: VoltGrid EV Management Suite (`https://voltgrid-ev.vercel.app/`)  
**Backend Documentation**: `https://eway-api-33je.onrender.com/docs`  
**Specification**: OpenAPI 3.1.0  
**Updated**: November 2026  

---

## 1. User Personas & Definitions

| Persona | Role Identifier (`user.role`) | Primary Responsibility | Primary Dashboard |
|---|---|---|---|
| **EV Customer** | `customer` | Locate charging stations, reserve time slots, monitor active charging sessions, manage EV vehicles and top up smart wallet. | `/customer/dashboard` |
| **Operations Admin** | `admin` | Oversee regional charging infrastructure, monitor charger telemetry, manage charging points, issue refunds, and resolve work tickets. | `/admin/dashboard` |
| **Executive Super Admin** | `super_admin` | Statewide oversight, executive governance, financial settlements, sub-admin management, and compliance audit logs. | `/super-admin/dashboard` |

---

## 2. Frontend Route Authorization Matrix

| Route Path | Description | Public / Unauth | `customer` | `admin` | `super_admin` | Unauthenticated Action | Unauthorized Action |
|---|---|:---:|:---:|:---:|:---:|---|---|
| `/` | Marketing Landing Page | ✅ ALLOWED | ✅ ALLOWED | ✅ ALLOWED | ✅ ALLOWED | Render page | N/A |
| `/login` | Central 3-Role Login Portal | ✅ ALLOWED | ➡️ Redirect to Dash | ➡️ Redirect to Dash | ➡️ Redirect to Dash | Render form | N/A |
| `/admin/login` | Direct Admin Sign In | ✅ ALLOWED | ➡️ Redirect to Dash | ➡️ Redirect to Dash | ➡️ Redirect to Dash | Render form | N/A |
| `/super-admin/login` | Direct Executive Portal | ✅ ALLOWED | ➡️ Redirect to Dash | ➡️ Redirect to Dash | ➡️ Redirect to Dash | Render form | N/A |
| `/auth/verify-otp` | Customer OTP Verification | ✅ ALLOWED | ➡️ Redirect to Dash | ➡️ Redirect to Dash | ➡️ Redirect to Dash | Render form | N/A |
| `/dashboard` | Generic Smart Dashboard | ❌ BLOCKED | ➡️ `/customer/dashboard` | ➡️ `/admin/dashboard` | ➡️ `/super-admin/dashboard` | ➡️ `/login` | N/A |
| `/app` | Generic App Route | ❌ BLOCKED | ➡️ `/customer/dashboard` | ➡️ `/admin/dashboard` | ➡️ `/super-admin/dashboard` | ➡️ `/login` | N/A |
| `/customer/*` | Customer Experience Routes | ❌ BLOCKED | ✅ ALLOWED | ❌ BLOCKED | ❌ BLOCKED | ➡️ `/login?redirect=...` | ➡️ `/admin/dashboard` or `/super-admin/dashboard` |
| `/customer/dashboard` | Customer Main Hub | ❌ BLOCKED | ✅ ALLOWED | ❌ BLOCKED | ❌ BLOCKED | ➡️ `/login` | ➡️ User Dashboard |
| `/customer/chargers` | Station Locator & Map | ❌ BLOCKED | ✅ ALLOWED | ❌ BLOCKED | ❌ BLOCKED | ➡️ `/login` | ➡️ User Dashboard |
| `/customer/reservations`| Slot Reservations | ❌ BLOCKED | ✅ ALLOWED | ❌ BLOCKED | ❌ BLOCKED | ➡️ `/login` | ➡️ User Dashboard |
| `/customer/charging` | Live Charging Session | ❌ BLOCKED | ✅ ALLOWED | ❌ BLOCKED | ❌ BLOCKED | ➡️ `/login` | ➡️ User Dashboard |
| `/customer/vehicles` | Saved Vehicles | ❌ BLOCKED | ✅ ALLOWED | ❌ BLOCKED | ❌ BLOCKED | ➡️ `/login` | ➡️ User Dashboard |
| `/customer/wallet` | Smart Wallet & Topup | ❌ BLOCKED | ✅ ALLOWED | ❌ BLOCKED | ❌ BLOCKED | ➡️ `/login` | ➡️ User Dashboard |
| `/admin/*` | Operations Center Routes | ❌ BLOCKED | ❌ BLOCKED | ✅ ALLOWED | ❌ BLOCKED | ➡️ `/admin/login?redirect=...` | ➡️ `/customer/dashboard` or `/super-admin/dashboard` |
| `/admin/dashboard` | Ops Overview & KPIs | ❌ BLOCKED | ❌ BLOCKED | ✅ ALLOWED | ❌ BLOCKED | ➡️ `/admin/login` | ➡️ User Dashboard |
| `/admin/zones` | Geographical Zones | ❌ BLOCKED | ❌ BLOCKED | ✅ ALLOWED | ❌ BLOCKED | ➡️ `/admin/login` | ➡️ User Dashboard |
| `/admin/charging-points`| EVSE Hardware Status | ❌ BLOCKED | ❌ BLOCKED | ✅ ALLOWED | ❌ BLOCKED | ➡️ `/admin/login` | ➡️ User Dashboard |
| `/admin/charging-sessions`| Real-time Sessions | ❌ BLOCKED | ❌ BLOCKED | ✅ ALLOWED | ❌ BLOCKED | ➡️ `/admin/login` | ➡️ User Dashboard |
| `/admin/pricing` | Tariff Management | ❌ BLOCKED | ❌ BLOCKED | ✅ ALLOWED | ❌ BLOCKED | ➡️ `/admin/login` | ➡️ User Dashboard |
| `/super-admin/*` | Executive Suite Routes | ❌ BLOCKED | ❌ BLOCKED | ❌ BLOCKED | ✅ ALLOWED | ➡️ `/super-admin/login?redirect=...`| ➡️ `/customer/dashboard` or `/admin/dashboard` |
| `/super-admin/dashboard`| Statewide Metrics | ❌ BLOCKED | ❌ BLOCKED | ❌ BLOCKED | ✅ ALLOWED | ➡️ `/super-admin/login` | ➡️ User Dashboard |
| `/super-admin/areas` | Multi-Zone Areas | ❌ BLOCKED | ❌ BLOCKED | ❌ BLOCKED | ✅ ALLOWED | ➡️ `/super-admin/login` | ➡️ User Dashboard |
| `/super-admin/admins` | Operator IAM Accounts | ❌ BLOCKED | ❌ BLOCKED | ❌ BLOCKED | ✅ ALLOWED | ➡️ `/super-admin/login` | ➡️ User Dashboard |
| `/super-admin/settlements`| Financial Settlements | ❌ BLOCKED | ❌ BLOCKED | ❌ BLOCKED | ✅ ALLOWED | ➡️ `/super-admin/login` | ➡️ User Dashboard |

---

## 3. Backend API Endpoint Permission Matrix

| Module | API Endpoint | Method | `customer` | `admin` | `super_admin` | Notes |
|---|---|:---:|:---:|:---:|:---:|---|
| **Health** | `/health` | GET | ✅ | ✅ | ✅ | Public health probe |
| **Auth** | `/v1/auth/send-otp` | POST | ✅ | ❌ | ❌ | Driver mobile OTP dispatch |
| **Auth** | `/v1/auth/verify-otp` | POST | ✅ | ❌ | ❌ | Driver mobile OTP validation |
| **Auth** | `/v1/auth/login` | POST | ❌ | ✅ | ✅ | Email/Password auth for Admins & Super Admins |
| **Auth** | `/v1/auth/logout` | POST | ✅ | ✅ | ✅ | Invalidates active session |
| **Auth** | `/v1/auth/me` | GET | ✅ | ✅ | ✅ | Returns current profile according to token |
| **Stations** | `/v1/stations` | GET | ✅ | ✅ | ✅ | Public/Driver station finder |
| **Customer** | `/v1/customer/profile` | GET / PATCH | ✅ | ❌ | ❌ | Driver personal profile |
| **Customer** | `/v1/customer/vehicles` | GET / POST | ✅ | ❌ | ❌ | Driver vehicle management |
| **Customer** | `/v1/customer/reservations` | GET / POST | ✅ | ❌ | ❌ | Driver slot booking |
| **Customer** | `/v1/customer/reservations/{id}/cancel` | POST | ✅ | ❌ | ❌ | Driver cancellation |
| **Charging** | `/v1/charging/sessions` | GET / POST | ✅ | ❌ | ❌ | Driver active charging control |
| **Wallet** | `/v1/wallet/balance` | GET | ✅ | ❌ | ❌ | Driver wallet balance |
| **Wallet** | `/v1/wallet/topup/intents` | POST | ✅ | ❌ | ❌ | Driver top-up initiation |
| **Admin** | `/v1/admin/dashboard` | GET | ❌ | ✅ | ❌ | Regional KPI telemetry |
| **Admin** | `/v1/admin/zones` | GET / POST | ❌ | ✅ | ❌ | Geographic operational zones |
| **Admin** | `/v1/admin/charging-points` | GET / POST | ❌ | ✅ | ❌ | EVSE hardware inventory |
| **Admin** | `/v1/admin/charging-sessions/{id}/stop` | POST | ❌ | ✅ | ❌ | Remote emergency session stop |
| **Admin** | `/v1/admin/charging-sessions/{id}/refund` | POST | ❌ | ✅ | ❌ | Session charge refund |
| **Super Admin** | `/v1/super-admin/dashboard` | GET | ❌ | ❌ | ✅ | Executive high-level overview |
| **Super Admin** | `/v1/super-admin/areas` | GET / POST | ❌ | ❌ | ✅ | Statewide hub distribution |
| **Super Admin** | `/v1/super-admin/admins` | GET / POST | ❌ | ❌ | ✅ | Create & audit operator admins |
| **Super Admin** | `/v1/super-admin/settlements` | GET | ❌ | ❌ | ✅ | Regional revenue settlement |

---

## 4. URL Tampering & Cross-Role Attack Defense

The application employs defense-in-depth against unauthorized access:

### 4.1 Client-Side Enforcement (`ProtectedRoute.tsx`)
```tsx
if (allowedRoles && user && !allowedRoles.includes(user.role)) {
  if (user.role === 'super_admin') return <Navigate to="/super-admin/dashboard" replace />;
  if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  return <Navigate to="/customer/dashboard" replace />;
}
```
If an authenticated user attempts to access a route belonging to another role by directly typing the URL into the browser navigation bar, the router intercepts the attempt and immediately redirects them to their own authorized dashboard.

### 4.2 Server-Side Bearer Token Enforcement
Every API request attaches the JWT bearer token:
`Authorization: Bearer <token>`
The backend decodes the token claims and validates role permissions on every API request.
- When an unauthorized role invokes a privileged endpoint (e.g., Customer invoking `/v1/super-admin/areas`), the server returns `HTTP 403 Forbidden`.
- When an expired or malformed token is provided, the server returns `HTTP 401 Unauthorized`, prompting the frontend to clear the stored session and redirect the user to login.

---

## 5. Session Storage & Lifecycle Security

- **Storage Strategy**:
  - `voltgrid_auth_token`: Stored in `localStorage` upon successful authentication.
  - `voltgrid_auth_user`: Serialized JSON storing `{ id, name, email, phone, role }`.
- **Session Restoration**:
  - On page refresh, `AuthContext` initializes by reading stored tokens and validating their structural integrity before mounting routes.
- **Logout Cleanup**:
  - `logout()` executes `POST /v1/auth/logout`, purges `localStorage`, clears in-memory React state, and routes to `/login`.
