import { pool } from '../src/database/db.js';
import fs from 'fs';

async function checkScanLogColumns() {
  try {
    const res = await pool.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'scan_logs'
      ORDER BY ordinal_position
    `);
    const out = res.rows.map(row => `${row.column_name}: ${row.data_type}`).join('\n');
    fs.writeFileSync('d:\\tssiahub\\backend\\tmp\\scan_log_columns.txt', out);
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

checkScanLogColumns();
