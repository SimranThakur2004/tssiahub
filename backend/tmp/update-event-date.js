import { pool } from '../src/database/db.js';

async function updateEventDate() {
  try {
    const today = new Date().toISOString().split('T')[0];
    const res = await pool.query("UPDATE events SET start_datetime = CURRENT_TIMESTAMP - interval '1 hour', end_datetime = CURRENT_TIMESTAMP + interval '5 hours' WHERE id = $1", ['3c1cc668-a7c8-4144-a237-104162cb2575']);
    console.log('Updated event date to today for testing', res.rowCount);
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

updateEventDate();
