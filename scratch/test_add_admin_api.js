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

async function testAddAdmin() {
  console.log('1. Authenticating Super Admin...');
  const saAuth = await request('/v1/auth/login', 'POST', {
    email: 'superadmin@ewaytoyourevs.in',
    password: 'SuperAdmin@2026!',
    role: 'super_admin'
  });
  const token = saAuth.data?.token;
  console.log('Super Admin Token:', token ? 'Obtained' : 'FAILED');

  const headers = { Authorization: `Bearer ${token}` };

  console.log('\n2. Listing existing areas to get valid area IDs...');
  const areas = await request('/v1/super-admin/areas', 'GET', null, headers);
  console.log('Areas returned:', areas.data?.length, areas.data?.[0]);
  const areaId = areas.data?.[0]?.id || 1;

  console.log('\n3. Testing POST /v1/super-admin/admins...');
  const newAdminPayload = {
    name: 'Suresh Varma',
    email: `suresh.varma.${Date.now()}@powergrid.in`,
    phone: '+91 98480 12345',
    password: 'AdminPassword@2026!',
    areaIds: [Number(areaId)],
    commissionRatePercent: 5.0,
    bankName: 'State Bank of India',
    accountLast4: '4321',
    ifsc: 'SBIN0001234'
  };

  const createRes = await request('/v1/super-admin/admins', 'POST', newAdminPayload, headers);
  console.log('Create Admin status:', createRes.status, createRes.data);

  console.log('\n4. Checking admin list after create...');
  const admins = await request('/v1/super-admin/admins', 'GET', null, headers);
  console.log('Admins count after creation:', admins.data?.length);
}

testAddAdmin();
