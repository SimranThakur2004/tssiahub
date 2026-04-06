import { pool } from '../src/database/db.js';

async function checkEventExists() {
  try {
    const res = await pool.query('SELECT id, name FROM events WHERE id = $1', ['3c1cc668-a7c8-4144-a237-104162cb2575']);
    console.log('--- EVENT DATA ---');
    console.log(JSON.stringify(res.rows, null, 2));
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

checkEventExists();
