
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

async function debug() {
  try {
    // Check event_targets table
    const targets = await pool.query('SELECT * FROM event_targets');
    console.log('=== EVENT TARGETS ===');
    console.log(targets.rows);

    // Check event_target_map
    const map = await pool.query('SELECT * FROM event_target_map');
    console.log('=== EVENT TARGET MAP ===');
    console.log(map.rows);

    // Simulate the formatEvent function logic
    const events = await pool.query('SELECT * FROM events ORDER BY created_at DESC LIMIT 1');
    const event = events.rows[0];
    console.log('\n=== SIMULATING formatEvent for event:', event.name, '===');

    // This is the query that would fail if event_targets has no rows
    const targetRes = await pool.query(
      `SELECT et.name FROM event_targets et JOIN event_target_map etm ON et.id = etm.target_id WHERE etm.event_id = $1`,
      [event.id]
    );
    console.log('Target result:', targetRes.rows);

    // Simulate the getAsync - it should return undefined/null gracefully with optional chaining
    const targetRow = targetRes.rows[0];
    console.log('eventFor:', targetRow?.name || 'All'); // This should default to 'All'

    // Check ticket_configurations columns
    const tc = await pool.query('SELECT column_name, data_type FROM information_schema.columns WHERE table_name = $1', ['ticket_configurations']);
    console.log('\n=== TICKET CONFIGURATIONS COLUMNS ===', tc.rows.map(r => r.column_name));

    const lpc = await pool.query('SELECT column_name, data_type FROM information_schema.columns WHERE table_name = $1', ['landing_page_configurations']);
    console.log('\n=== LANDING PAGE CONFIG COLUMNS ===', lpc.rows.map(r => r.column_name));

  } catch (err) {
    console.error('DEBUG ERROR:', err.message, err.stack);
  } finally {
    await pool.end();
  }
}

debug();
