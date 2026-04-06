import { pool } from '../src/database/db.js';

async function checkParticipant() {
  try {
    const eventId = '3c1cc668-a7c8-4144-a237-104162cb2575';
    const res = await pool.query('SELECT name, email, qr_pass_code, registration_status_id, attendance_status_id FROM participants WHERE event_id = $1 LIMIT 1', [eventId]);
    console.log('--- PARTICIPANT DATA ---');
    console.log(JSON.stringify(res.rows[0], null, 2));
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

checkParticipant();
