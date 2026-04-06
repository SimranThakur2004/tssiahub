import { pool } from '../src/database/db.js';

async function checkRoles() {
  try {
    const res = await pool.query('SELECT * FROM roles');
    console.log('--- ROLES ---');
    res.rows.forEach(r => console.log(`${r.id}: ${r.name}`));
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

checkRoles();
