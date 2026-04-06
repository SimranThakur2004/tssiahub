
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
    // 1. Fetch events
    const events = await pool.query('SELECT * FROM events ORDER BY created_at DESC LIMIT 3');
    console.log('=== EVENTS ===');
    events.rows.forEach(e => console.log(JSON.stringify(e)));

    for (const event of events.rows) {
      const id = event.id;

      // 2. Image
      if (event.image_id) {
        const img = await pool.query('SELECT * FROM images WHERE id = $1', [event.image_id]);
        console.log('IMAGE:', img.rows[0]);
      }

      // 3. Target
      const target = await pool.query(
        'SELECT et.name FROM event_targets et JOIN event_target_map etm ON et.id = etm.target_id WHERE etm.event_id = $1',
        [id]
      );
      console.log('TARGET:', target.rows);

      // 4. Custom fields
      const fields = await pool.query(
        'SELECT cf.*, ft.name as type_name FROM custom_fields cf JOIN field_types ft ON cf.field_type_id = ft.id WHERE cf.event_id = $1',
        [id]
      );
      console.log('CUSTOM FIELDS:', fields.rows.length);

      // 5. Landing page config
      const lpc = await pool.query('SELECT * FROM landing_page_configurations WHERE event_id = $1', [id]);
      console.log('LANDING CONFIG:', lpc.rows.length, 'rows');

      // 6. Ticket config
      const tc = await pool.query('SELECT * FROM ticket_configurations WHERE event_id = $1', [id]);
      console.log('TICKET CONFIG:', tc.rows.length, 'rows');

      // 7. Success page
      const sp = await pool.query('SELECT * FROM success_pages WHERE event_id = $1', [id]);
      console.log('SUCCESS PAGE:', sp.rows.length, 'rows');
    }
  } catch (err) {
    console.error('DEBUG ERROR:', err);
  } finally {
    await pool.end();
  }
}

debug();
