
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

async function listTables() {
  try {
    const res = await pool.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name");
    console.log('=== TABLES IN DB ===');
    console.log(res.rows.map(r => r.table_name).join(', '));

    for (const table of res.rows) {
      if (table.table_name.includes('verifier') || table.table_name.includes('user')) {
        const cols = await pool.query(`SELECT column_name, data_type FROM information_schema.columns WHERE table_name = '${table.table_name}'`);
        console.log(`\n--- ${table.table_name} Columns ---`);
        cols.rows.forEach(c => console.log(`  ${c.column_name}: ${c.data_type}`));
      }
    }
  } catch (err) {
    console.error(err);
  } finally {
    await pool.end();
  }
}

listTables();
