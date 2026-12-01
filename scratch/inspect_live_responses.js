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
      timeout: 15000,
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

async function inspectAll() {
  console.log('Authenticating all 3 roles...');
  const customerAuth = await request('/v1/auth/verify-otp', 'POST', {
    countryCode: '+91',
    phoneNumber: '8074407557',
    otp: '123456',
    role: 'customer',
  });
  const cToken = customerAuth.data?.token;

  const adminAuth = await request('/v1/auth/login', 'POST', {
    email: 'ravi.kumar@powergrid.in',
    password: 'Admin@2026!',
    role: 'admin',
  });
  const aToken = adminAuth.data?.token;

  const saAuth = await request('/v1/auth/login', 'POST', {
    email: 'superadmin@ewaytoyourevs.in',
    password: 'SuperAdmin@2026!',
    role: 'super_admin',
  });
  const saToken = saAuth.data?.token;

  console.log('\n--- 1. CUSTOMER ENDPOINTS ---');
  for (const ep of [
    '/v1/customer/profile',
    '/v1/customer/dashboard',
    '/v1/customer/vehicles',
    '/v1/customer/reservations',
    '/v1/customer/charging-history',
    '/v1/wallet/balance',
    '/v1/wallet/transactions',
    '/v1/stations',
    '/v1/notifications',
  ]) {
    const res = await request(ep, 'GET', null, { 'Authorization': `Bearer ${cToken}` });
    const keys = typeof res.data === 'object' && res.data !== null ? (Array.isArray(res.data) ? `Array[${res.data.length}]` : Object.keys(res.data).join(', ')) : typeof res.data;
    console.log(`[${res.status}] ${ep} => ${keys}`);
  }

  console.log('\n--- 2. ADMIN ENDPOINTS ---');
  for (const ep of [
    '/v1/admin/dashboard',
    '/v1/admin/zones',
    '/v1/admin/charging-points',
    '/v1/admin/users',
    '/v1/admin/vehicles',
    '/v1/admin/charging-sessions',
    '/v1/admin/reservations',
    '/v1/admin/tariffs',
    '/v1/admin/wallet-transactions',
    '/v1/admin/maintenance',
  ]) {
    const res = await request(ep, 'GET', null, { 'Authorization': `Bearer ${aToken}` });
    const keys = typeof res.data === 'object' && res.data !== null ? (Array.isArray(res.data) ? `Array[${res.data.length}]` : Object.keys(res.data).join(', ')) : typeof res.data;
    console.log(`[${res.status}] ${ep} => ${keys}`);
  }

  console.log('\n--- 3. SUPER ADMIN ENDPOINTS ---');
  for (const ep of [
    '/v1/super-admin/dashboard',
    '/v1/super-admin/areas',
    '/v1/super-admin/admins',
    '/v1/super-admin/customers',
    '/v1/super-admin/payments',
    '/v1/super-admin/settlements',
    '/v1/super-admin/reports',
    '/v1/super-admin/audit-logs',
  ]) {
    const res = await request(ep, 'GET', null, { 'Authorization': `Bearer ${saToken}` });
    const keys = typeof res.data === 'object' && res.data !== null ? (Array.isArray(res.data) ? `Array[${res.data.length}]` : Object.keys(res.data).join(', ')) : typeof res.data;
    console.log(`[${res.status}] ${ep} => ${keys}`);
  }
}

inspectAll();
