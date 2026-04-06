import { pool } from '../src/database/db.js';
import fs from 'fs';

async function checkColumns() {
  try {
    const res = await pool.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'participants'
      ORDER BY ordinal_position
    `);
    const out = res.rows.map(row => `${row.column_name}: ${row.data_type}`).join('\n');
    fs.writeFileSync('d:\\tssiahub\\backend\\tmp\\columns.txt', out);
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

checkColumns();
