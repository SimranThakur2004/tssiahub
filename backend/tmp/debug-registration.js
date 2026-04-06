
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
    // Check participants table columns
    const pCols = await pool.query(
      'SELECT column_name, data_type FROM information_schema.columns WHERE table_name = $1 ORDER BY ordinal_position',
      ['participants']
    );
    console.log('=== PARTICIPANTS COLUMNS ===');
    pCols.rows.forEach(r => console.log(`  ${r.column_name}: ${r.data_type}`));

    // Check registration_status
    const rs = await pool.query('SELECT * FROM registration_status');
    console.log('\n=== REGISTRATION STATUS ===');
    console.log(rs.rows);

    // Check attendance_status
    const as_ = await pool.query('SELECT * FROM attendance_status');
    console.log('\n=== ATTENDANCE STATUS ===');
    console.log(as_.rows);

    // Check participant_custom_values columns
    const pcv = await pool.query(
      'SELECT column_name FROM information_schema.columns WHERE table_name = $1',
      ['participant_custom_values']
    );
    console.log('\n=== PARTICIPANT_CUSTOM_VALUES COLUMNS ===');
    console.log(pcv.rows);

    // Get a sample event to test with
    const events = await pool.query('SELECT id, name FROM events LIMIT 1');
    if (events.rows.length > 0) {
      const event = events.rows[0];
      console.log('\n=== SAMPLE EVENT ===');
      console.log(event);

      // Get custom fields for that event
      const cfs = await pool.query(
        'SELECT cf.*, ft.name as type_name FROM custom_fields cf JOIN field_types ft ON cf.field_type_id = ft.id WHERE cf.event_id = $1',
        [event.id]
      );
      console.log('\n=== CUSTOM FIELDS for event ===');
      cfs.rows.forEach(f => console.log(`  id=${f.id}, field_name=${f.field_name}, type=${f.type_name}, is_required=${f.is_required}, is_enabled=${f.is_enabled}`));

      // Try a test insert
      console.log('\n=== TESTING INSERT ===');
      const testId = 'test-participant-123';
      try {
        await pool.query(
          `INSERT INTO participants (id, event_id, name, email, registration_status_id, attendance_status_id, qr_pass_code, registered_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP)`,
          [testId, event.id, 'Test User', `test${Date.now()}@example.com`, 1, 1, `QR-TEST-${Date.now()}`]
        );
        console.log('✅ Test insert succeeded!');
        // Clean up
        await pool.query('DELETE FROM participants WHERE id = $1', [testId]);
        console.log('✅ Test cleanup done');
      } catch (insertErr) {
        console.error('❌ Insert failed:', insertErr.message);
      }
    }
  } catch (err) {
    console.error('Debug error:', err.message);
  } finally {
    await pool.end();
  }
}

debug();
