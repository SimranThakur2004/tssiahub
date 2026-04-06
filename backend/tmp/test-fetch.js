import { allAsync } from '../src/database/db.js';

async function testFetch() {
  try {
    console.log('🔍 Fetching events from PostgreSQL...');
    const events = await allAsync('SELECT * FROM events');
    console.log('--- EVENTS_START ---');
    console.log(JSON.stringify(events, null, 2));
    console.log('--- EVENTS_END ---');
    process.exit(0);
  } catch (error) {
    console.error('❌ Fetch error:', error.message);
    process.exit(1);
  }
}

testFetch();
