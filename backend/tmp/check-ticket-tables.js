
import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '../.env') });

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

async function checkColumns() {
  try {
    const res = await pool.query(`
      SELECT table_name, column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name IN ('ticket_templates', 'ticket_configurations')
    `);
    console.log('--- Columns ---');
    res.rows.forEach(r => console.log(`  ${r.table_name}.${r.column_name}: ${r.data_type}`));
  } catch (err) {
    console.error(err.message);
  } finally {
    await pool.end();
  }
}

checkColumns();
