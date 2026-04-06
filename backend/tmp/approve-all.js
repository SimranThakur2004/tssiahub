import { pool } from '../src/database/db.js';

async function approveAll() {
  try {
    const res = await pool.query('UPDATE participants SET registration_status_id = 2 WHERE event_id = $1', ['3c1cc668-a7c8-4144-a237-104162cb2575']);
    console.log('Approved', res.rowCount, 'participants');
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

approveAll();
