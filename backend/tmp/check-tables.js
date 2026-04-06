import { pool } from '../src/database/db.js';

async function checkTables() {
  try {
    const res = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
    console.log('--- TABLES_START ---');
    console.log(res.rows.map(row => row.table_name).join(','));
    console.log('--- TABLES_END ---');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error checking tables:', error.message);
    process.exit(1);
  }
}

checkTables();
