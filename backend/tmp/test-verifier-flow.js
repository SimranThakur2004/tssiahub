import fetch from 'node-fetch';

async function testVerifierLogin() {
  try {
    const response = await fetch('http://localhost:5000/api/auth/verifier-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'john.v@test.com', password: 'password123' })
    });
    const data = await response.json();
    console.log('--- LOGIN RESPONSE ---');
    console.log(JSON.stringify(data, null, 2));
    
    if (data.token) {
      const verifyRes = await fetch('http://localhost:5000/api/auth/verify', {
        headers: { 'Authorization': `Bearer ${data.token}` }
      });
      const verifyData = await verifyRes.json();
      console.log('--- VERIFY RESPONSE ---');
      console.log(JSON.stringify(verifyData, null, 2));
      
      const eventId = verifyData.user.assignedEventId;
      if (eventId) {
        const eventRes = await fetch(`http://localhost:5000/api/events/${eventId}`);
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

testVerifierLogin();
