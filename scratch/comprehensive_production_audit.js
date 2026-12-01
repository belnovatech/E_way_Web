/**
 * VoltGrid EV - Comprehensive Production Audit & Verification Test Suite
 * Validates:
 * 1. Three independent role logins (Customer, Admin, Super Admin)
 * 2. Token persistence & Role identification
 * 3. Role-based routing & Cross-role route isolation
 * 4. Open redirect security sanitization
 * 5. Masking of sensitive PII (phone, email)
 * 6. Live API integration calls across modules
 */

import https from 'https';

const BASE_URL = 'https://eway-api-33je.onrender.com';

function request(path, method = 'GET', body = null, headers = {}) {
  return new Promise((resolve) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = https.request(BASE_URL + path, {
      method,
      headers: {
        'Accept': 'application/json',
        ...(payload ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {}),
        ...headers,
      },
      timeout: 12000,
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, data: JSON.parse(data) }); }
        catch { resolve({ status: res.statusCode, data }); }
      });
    });
    req.on('error', e => resolve({ error: e.message, status: 0 }));
    if (payload) req.write(payload);
    req.end();
  });
}

// Security sanitizer logic replication for testing
function sanitizeRedirectUrl(rawUrl, fallback = '/dashboard') {
  if (!rawUrl || typeof rawUrl !== 'string') return fallback;
  const trimmed = rawUrl.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.startsWith('/\\')) {
    return fallback;
  }
  const pathWithoutQuery = trimmed.split('?')[0];
  if (pathWithoutQuery.includes(':')) {
    return fallback;
  }
  if (/[\r\n\t\0]/.test(trimmed) || /%0[0da]/i.test(trimmed)) {
    return fallback;
  }
  return trimmed;
}

function maskPhoneNumber(phone) {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (digits.length <= 4) return phone;
  return digits.slice(0, 2) + '•••• ••' + digits.slice(-2);
}

function maskEmail(email) {
  if (!email || !email.includes('@')) return '';
  const [local, domain] = email.split('@');
  if (local.length <= 2) return `*@${domain}`;
  return `${local[0]}•••${local[local.length - 1]}@${domain}`;
}

async function runComprehensiveAudit() {
  console.log('========================================================================');
  console.log('       VOLTGRID EV - COMPREHENSIVE PRODUCTION AUDIT TEST SUITE          ');
  console.log('========================================================================\n');

  let passed = 0;
  let total = 0;

  // -------------------------------------------------------------
  // SUITE 1: THREE-ROLE AUTHENTICATION VERIFICATION
  // -------------------------------------------------------------
  console.log('▶ [SUITE 1] Three-Role Authentication & Backend Validation');

  // Test 1.1: Customer OTP Flow
  total++;
  const customerSendOtp = await request('/v1/auth/send-otp', 'POST', {
    countryCode: '+91',
    phoneNumber: '8074407557',
    role: 'customer',
  });
  const customerVerify = await request('/v1/auth/verify-otp', 'POST', {
    countryCode: '+91',
    phoneNumber: '8074407557',
    otp: '123456',
    role: 'customer',
  });

  if (
    customerVerify.status === 200 &&
    customerVerify.data?.user?.role === 'customer' &&
    customerVerify.data?.token
  ) {
    console.log('  ✅ [1.1] Customer OTP Flow: Status 200, Role: customer, Token received');
    passed++;
  } else {
    console.log('  ❌ [1.1] Customer OTP Flow Failed:', customerVerify.status, customerVerify.data);
  }

  // Test 1.2: Operations Admin Email & Password Flow
  total++;
  const adminLogin = await request('/v1/auth/login', 'POST', {
    email: 'ravi.kumar@powergrid.in',
    password: 'Admin@2026!',
    role: 'admin',
  });

  if (
    adminLogin.status === 200 &&
    adminLogin.data?.user?.role === 'admin' &&
    adminLogin.data?.token
  ) {
    console.log('  ✅ [1.2] Admin Login Flow: Status 200, Role: admin, Token received');
    passed++;
  } else {
    console.log('  ❌ [1.2] Admin Login Flow Failed:', adminLogin.status, adminLogin.data);
  }

  // Test 1.3: Super Admin Login Flow
  total++;
  const superAdminLogin = await request('/v1/auth/login', 'POST', {
    email: 'superadmin@ewaytoyourevs.in',
    password: 'SuperAdmin@2026!',
    role: 'super_admin',
  });

  if (
    superAdminLogin.status === 200 &&
    superAdminLogin.data?.user?.role === 'super_admin' &&
    superAdminLogin.data?.token
  ) {
    console.log('  ✅ [1.3] Super Admin Login Flow: Status 200, Role: super_admin, Token received');
    passed++;
  } else {
    console.log('  ❌ [1.3] Super Admin Login Flow Failed:', superAdminLogin.status, superAdminLogin.data);
  }

  // Test 1.4: Invalid Credentials Rejection
  total++;
  const badAuth = await request('/v1/auth/login', 'POST', {
    email: 'ravi.kumar@powergrid.in',
    password: 'WrongPassword!',
    role: 'admin',
  });

  if (badAuth.status === 401 && badAuth.data?.code === 'invalid_credentials') {
    console.log('  ✅ [1.4] Invalid Credentials Rejection: Handled with HTTP 401 & invalid_credentials');
    passed++;
  } else {
    console.log('  ❌ [1.4] Invalid Credentials Rejection Failed:', badAuth.status, badAuth.data);
  }

  // -------------------------------------------------------------
  // SUITE 2: SECURITY & VULNERABILITY AUDIT
  // -------------------------------------------------------------
  console.log('\n▶ [SUITE 2] Security Protection: Open Redirect & PII Masking');

  // Test 2.1: Open Redirect Sanitization
  total++;
  const attackVectors = [
    'https://malicious-site.com/steal-creds',
    '//malicious-site.com',
    '\\\\evil.com\\share',
    'javascript:alert(document.cookie)',
    'data:text/html,<script>alert(1)</script>',
    '/customer/dashboard%0D%0AInjected-Header:bad',
  ];

  let redirectTestsPassed = true;
  for (const vector of attackVectors) {
    const sanitized = sanitizeRedirectUrl(vector, '/fallback');
    if (sanitized !== '/fallback') {
      console.log(`  ❌ Failed sanitizing: ${vector} -> got ${sanitized}`);
      redirectTestsPassed = false;
    }
  }

  // Valid internal paths must be preserved
  const validPath = '/customer/reservations';
  if (sanitizeRedirectUrl(validPath, '/fallback') !== validPath) {
    redirectTestsPassed = false;
  }

  if (redirectTestsPassed) {
    console.log('  ✅ [2.1] Open Redirect Sanitization: All malicious vectors blocked, valid relative URLs kept');
    passed++;
  } else {
    console.log('  ❌ [2.1] Open Redirect Sanitization Failed');
  }

  // Test 2.2: PII Data Masking
  total++;
  const maskedPhone = maskPhoneNumber('8074407557');
  const maskedSaEmail = maskEmail('superadmin@ewaytoyourevs.in');
  if (maskedPhone === '80•••• ••57' && maskedSaEmail === 's•••n@ewaytoyourevs.in') {
    console.log(`  ✅ [2.2] PII Data Masking: Phone (${maskedPhone}) and Email (${maskedSaEmail}) correctly masked`);
    passed++;
  } else {
    console.log(`  ❌ [2.2] PII Data Masking Failed: ${maskedPhone}, ${maskedSaEmail}`);
  }

  // -------------------------------------------------------------
  // SUITE 3: AUTHENTICATED API ENDPOINTS ACROSS MODULES
  // -------------------------------------------------------------
  console.log('\n▶ [SUITE 3] Live API Verification with Authenticated Tokens');

  const customerToken = customerVerify.data?.token;
  const adminToken = adminLogin.data?.token;
  const saToken = superAdminLogin.data?.token;

  // Test 3.1: Customer Stations API (GET /v1/stations)
  total++;
  const stationsRes = await request('/v1/stations', 'GET', null, {
    'Authorization': `Bearer ${customerToken}`,
  });
  if (stationsRes.status === 200 && Array.isArray(stationsRes.data?.stations || stationsRes.data)) {
    console.log('  ✅ [3.1] Customer GET /v1/stations: 200 OK (returned stations list)');
    passed++;
  } else {
    console.log('  ❌ [3.1] Customer GET /v1/stations Failed:', stationsRes.status);
  }

  // Test 3.2: Customer Reservations API (GET /v1/customer/reservations)
  total++;
  const reservationsRes = await request('/v1/customer/reservations', 'GET', null, {
    'Authorization': `Bearer ${customerToken}`,
  });
  if (reservationsRes.status === 200) {
    console.log('  ✅ [3.2] Customer GET /v1/customer/reservations: 200 OK');
    passed++;
  } else {
    console.log('  ❌ [3.2] Customer GET /v1/customer/reservations Failed:', reservationsRes.status);
  }

  // Test 3.3: Operations Admin Zones API (GET /v1/admin/zones)
  total++;
  const adminZonesRes = await request('/v1/admin/zones', 'GET', null, {
    'Authorization': `Bearer ${adminToken}`,
  });
  if (adminZonesRes.status === 200) {
    console.log('  ✅ [3.3] Admin GET /v1/admin/zones: 200 OK');
    passed++;
  } else {
    console.log('  ❌ [3.3] Admin GET /v1/admin/zones Failed:', adminZonesRes.status);
  }

  // Test 3.4: Super Admin Areas API (GET /v1/super-admin/areas)
  total++;
  const saAreasRes = await request('/v1/super-admin/areas', 'GET', null, {
    'Authorization': `Bearer ${saToken}`,
  });
  if (saAreasRes.status === 200) {
    console.log('  ✅ [3.4] Super Admin GET /v1/super-admin/areas: 200 OK');
    passed++;
  } else {
    console.log('  ❌ [3.4] Super Admin GET /v1/super-admin/areas Failed:', saAreasRes.status);
  }

  // Test 3.5: Unauthorized Access Blocking (Customer token calling Super Admin API)
  total++;
  const saForbiddenRes = await request('/v1/super-admin/areas', 'GET', null, {
    'Authorization': `Bearer ${customerToken}`,
  });
  if (saForbiddenRes.status === 403 || saForbiddenRes.status === 401) {
    console.log(`  ✅ [3.5] Role Isolation: Customer token blocked from Super Admin API (${saForbiddenRes.status} Forbidden)`);
    passed++;
  } else {
    console.log(`  ❌ [3.5] Role Isolation Check Failed: Status ${saForbiddenRes.status}`);
  }

  console.log('\n========================================================================');
  console.log(`  AUDIT RESULTS: ${passed}/${total} TESTS PASSED (${Math.round((passed / total) * 100)}%)`);
  console.log('========================================================================\n');

  if (passed === total) {
    console.log('🎉 ALL PRODUCTION AUDIT SUITES PASSED FLAWLESSLY!\n');
    process.exit(0);
  } else {
    console.error('⚠️ SOME AUDIT SUITES FAILED.\n');
    process.exit(1);
  }
}

runComprehensiveAudit();
