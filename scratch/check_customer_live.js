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

async function checkCustomer() {
  await request('/v1/auth/send-otp', 'POST', {
    countryCode: '+91',
    phoneNumber: '8074407557',
    role: 'customer',
  });
  const auth = await request('/v1/auth/verify-otp', 'POST', {
    countryCode: '+91',
    phoneNumber: '8074407557',
    otp: '123456',
    role: 'customer',
  });
  const token = auth.data?.token;
  console.log('Customer token received:', !!token);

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
    const res = await request(ep, 'GET', null, { 'Authorization': `Bearer ${token}` });
    const keys = typeof res.data === 'object' && res.data !== null ? (Array.isArray(res.data) ? `Array[${res.data.length}]` : Object.keys(res.data).join(', ')) : typeof res.data;
    console.log(`[${res.status}] ${ep} => ${keys}`);
  }
}

checkCustomer();
