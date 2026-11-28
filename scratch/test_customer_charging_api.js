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

async function testCharging() {
  console.log('1. Authenticating customer...');
  await request('/v1/auth/send-otp', 'POST', { countryCode: '+91', phoneNumber: '8074407557', role: 'customer' });
  const auth = await request('/v1/auth/verify-otp', 'POST', { countryCode: '+91', phoneNumber: '8074407557', otp: '123456', role: 'customer' });
  const token = auth.data?.token;
  console.log('Customer token:', token ? 'Obtained' : 'FAILED');

  const headers = { Authorization: `Bearer ${token}` };

  console.log('\n2. Checking wallet balance...');
  const bal = await request('/v1/wallet/balance', 'GET', null, headers);
  console.log('Wallet balance:', bal.data);

  console.log('\n3. Checking active session...');
  const active = await request('/v1/charging/sessions/active', 'GET', null, headers);
  console.log('Active session:', active.status, active.data);

  console.log('\n4. Getting stations / chargers...');
  const stations = await request('/v1/stations', 'GET', null, headers);
  console.log('Stations count:', stations.data?.length);
  const firstStationId = stations.data?.[0]?.id;
  
  const chargers = await request(`/v1/stations/${firstStationId}/chargers`, 'GET', null, headers);
  console.log('Chargers for station 1:', chargers.data?.length, chargers.data?.[0]);
  const pointCode = chargers.data?.[0]?.pointCode || chargers.data?.[0]?.id || 'AP-Z01-C1';

  console.log('\n5. Getting customer vehicles...');
  const vehs = await request('/v1/customer/vehicles', 'GET', null, headers);
  console.log('Vehicles:', vehs.data?.length, vehs.data?.[0]);
  const vehicleId = vehs.data?.[0]?.id;

  console.log(`\n6. Testing start session for chargerId=${pointCode}, vehicleId=${vehicleId}...`);
  const start = await request('/v1/charging/sessions', 'POST', {
    chargerId: String(pointCode),
    vehicleId: vehicleId ? Number(vehicleId) : null,
  }, headers);
  console.log('Start session response:', start.status, start.data);

  if (start.status === 201 || start.status === 200) {
    const sessionId = start.data?.sessionId || start.data?.id;
    console.log(`\n7. Checking session ${sessionId} details...`);
    const sDetail = await request(`/v1/charging/sessions/${sessionId}`, 'GET', null, headers);
    console.log('Session detail:', sDetail.status, sDetail.data);

    console.log(`\n8. Testing stop session ${sessionId}...`);
    const stopRes = await request(`/v1/charging/sessions/${sessionId}/stop`, 'POST', null, headers);
    console.log('Stop session response:', stopRes.status, stopRes.data);

    console.log('\n9. Checking wallet balance after stop...');
    const balAfter = await request('/v1/wallet/balance', 'GET', null, headers);
    console.log('Wallet balance after stop:', balAfter.data);

    console.log('\n10. Checking notifications...');
    const notifs = await request('/v1/notifications', 'GET', null, headers);
    console.log('Notifications count:', notifs.data?.items?.length || notifs.data?.length);
  } else if (active.data && active.data.sessionId) {
    console.log('Stopping already active session:', active.data.sessionId);
    const stopRes = await request(`/v1/charging/sessions/${active.data.sessionId}/stop`, 'POST', null, headers);
    console.log('Stop existing session:', stopRes.status, stopRes.data);
  }
}

testCharging();
