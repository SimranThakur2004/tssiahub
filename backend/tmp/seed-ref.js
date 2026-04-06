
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

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Roles
    await client.query(`INSERT INTO roles (id, name) VALUES (1, 'admin'), (2, 'verifier') ON CONFLICT DO NOTHING`);
    
    // Registration statuses
    await client.query(`INSERT INTO registration_status (id, name) VALUES (1, 'pending'), (2, 'approved'), (3, 'denied') ON CONFLICT DO NOTHING`);
    
    // Attendance statuses
    await client.query(`INSERT INTO attendance_status (id, name) VALUES (1, 'registered'), (2, 'verified') ON CONFLICT DO NOTHING`);

    // Field types
    await client.query(`INSERT INTO field_types (id, name) VALUES (1, 'text'), (2, 'email'), (3, 'tel'), (4, 'select'), (5, 'textarea'), (6, 'checkbox'), (7, 'number') ON CONFLICT DO NOTHING`);

    await client.query(`
      INSERT INTO event_targets (id, name) VALUES 
      (1, 'Admin'), (2, 'Member'), (3, 'Non-Member'), (4, 'All')
      ON CONFLICT DO NOTHING
    `);

    await client.query('COMMIT');
    console.log('✅ Seeding completed successfully!');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Seeding failed:', err.message);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
