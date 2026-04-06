import { pool } from '../src/database/db.js';

async function checkVerifierAssignment() {
  try {
    const res = await pool.query('SELECT id, email, assignedeventid, assignedeventids FROM users WHERE email = $1', ['john.v@test.com']);
    console.log('--- VERIFIER ASSIGNMENT ---');
    console.log(JSON.stringify(res.rows[0], null, 2));
    
    // Also check available events
    const evRes = await pool.query('SELECT id, title FROM events LIMIT 5');
    console.log('--- AVAILABLE EVENTS ---');
    console.log(JSON.stringify(evRes.rows, null, 2));
    
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

checkVerifierAssignment();
