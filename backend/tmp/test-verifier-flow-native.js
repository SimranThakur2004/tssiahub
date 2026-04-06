import http from 'http';

function post(url, body) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const req = http.request({
      hostname: u.hostname,
      port: u.port,
      path: u.pathname,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => resolve({ ok: res.statusCode < 400, json: () => JSON.parse(data), statusCode: res.statusCode }));
    });
    req.on('error', reject);
    req.write(JSON.stringify(body));
    req.end();
  });
}

function get(url, headers = {}) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const req = http.request({
      hostname: u.hostname,
      port: u.port,
      path: u.pathname + u.search,
      method: 'GET',
      headers
    }, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => resolve({ ok: res.statusCode < 400, json: () => JSON.parse(data), statusCode: res.statusCode }));
    });
    req.on('error', reject);
    req.end();
  });
}

async function testVerifierFlow() {
  try {
    const loginRes = await post('http://localhost:5000/api/auth/verifier-login', { email: 'john.v@test.com', password: 'password123' });
    const loginData = await loginRes.json();
    console.log('--- LOGIN RESPONSE ---');
    console.log(JSON.stringify(loginData, null, 2));
    
    if (loginData.token) {
      const verifyRes = await get('http://localhost:5000/api/auth/verify', { 'Authorization': `Bearer ${loginData.token}` });
      const verifyData = await verifyRes.json();
      console.log('--- VERIFY RESPONSE ---');
      console.log(JSON.stringify(verifyData, null, 2));
      
      const eventId = verifyData.user.assignedEventId;
      if (eventId) {
        const eventRes = await get(`http://localhost:5000/api/events/${eventId}`);
        const eventData = await eventRes.json();
        console.log('--- EVENT DATA ---');
        console.log(JSON.stringify(eventData, null, 2));
      }
    }
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

testVerifierFlow();
