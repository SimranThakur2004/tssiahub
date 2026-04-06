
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

async function test() {
  try {
    // Get an event with its custom fields
    const event = await pool.query('SELECT id, name FROM events LIMIT 1');
    const eventId = event.rows[0].id;
    console.log('Testing event:', event.rows[0].name, 'ID:', eventId);

    // Get the field IDs
    const fields = await pool.query(`
      SELECT cf.id, cf.field_name, ft.name as type_name
      FROM custom_fields cf
      JOIN field_types ft ON cf.field_type_id = ft.id
      WHERE cf.event_id = $1
    `, [eventId]);
    
    // Build formData keyed by UUID (as the frontend would send)
    const formData = {};
    fields.rows.forEach(f => {
      const n = f.field_name.toLowerCase();
      if (n === 'name') formData[f.id] = 'Jane Doe';
      else if (n.includes('email')) formData[f.id] = `jdoe${Date.now()}@example.com`;
      else if (n.includes('mobile') || n.includes('phone')) formData[f.id] = '9876543210';
      else if (n === 'designation') formData[f.id] = 'Engineer';
      else if (n.includes('organization') || n.includes('company')) formData[f.id] = 'TSSIA Corp';
      else formData[f.id] = 'N/A';
    });

    console.log('\nFormData being sent:', JSON.stringify(formData, null, 2));

    // Call the registration API
    const response = await fetch('http://localhost:5000/api/participants/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventId, formData })
    });

    const result = await response.json();
    console.log('\nResponse status:', response.status);
    console.log('Response:', JSON.stringify(result, null, 2));

    if (response.ok) {
      console.log('\n✅ Registration SUCCESS!');
      console.log('QR Code:', result.qrCode);
      // Clean up test participant
      await pool.query('DELETE FROM participant_custom_values WHERE participant_id = $1', [result.id]);
      await pool.query('DELETE FROM participants WHERE id = $1', [result.id]);
      console.log('✅ Cleaned up test participant');
    } else {
      console.log('\n❌ Registration FAILED:', result);
    }
  } catch (err) {
    console.error('Test error:', err.message);
  } finally {
    await pool.end();
  }
}

test();
