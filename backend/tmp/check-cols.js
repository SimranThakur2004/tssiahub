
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

async function checkCols() {
  const tables = ['events', 'images', 'event_targets', 'event_target_map', 'success_pages'];
  for (const table of tables) {
    const res = await pool.query('SELECT column_name, data_type FROM information_schema.columns WHERE table_name = $1', [table]);
    console.log(`Table: ${table}`);
    console.log(res.rows);
  }
  await pool.end();
}

checkCols();
