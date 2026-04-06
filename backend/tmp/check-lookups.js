import { pool } from '../src/database/db.js';

async function checkLookups() {
  try {
    const rs = await pool.query('SELECT * FROM registration_status');
    const as = await pool.query('SELECT * FROM attendance_status');
    console.log('--- REGISTRATION STATUS ---');
    rs.rows.forEach(r => console.log(`${r.id}: ${r.name}`));
    console.log('--- ATTENDANCE STATUS ---');
    as.rows.forEach(r => console.log(`${r.id}: ${r.name}`));
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

checkLookups();
