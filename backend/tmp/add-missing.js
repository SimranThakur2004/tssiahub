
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

async function addMissing() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    console.log('Adding missing configuration tables...');

    await client.query(`
      CREATE TABLE IF NOT EXISTS landing_page_configurations (
        id VARCHAR(255) PRIMARY KEY,
        event_id VARCHAR(255) UNIQUE NOT NULL,
        hero_title TEXT,
        hero_subtitle TEXT,
        show_image BOOLEAN DEFAULT TRUE,
        show_countdown BOOLEAN DEFAULT TRUE,
        show_venue BOOLEAN DEFAULT TRUE,
        show_schedule BOOLEAN DEFAULT TRUE,
        theme_color TEXT,
        about_event TEXT,
        show_member_block BOOLEAN DEFAULT TRUE,
        sponsors JSONB,
        notice_block JSONB,
        custom_sections JSONB,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS ticket_configurations (
        id VARCHAR(255) PRIMARY KEY,
        event_id VARCHAR(255) UNIQUE NOT NULL,
        is_enabled BOOLEAN DEFAULT TRUE,
        prefix TEXT,
        template_name TEXT DEFAULT 'standard',
        show_qr BOOLEAN DEFAULT TRUE,
        show_logo BOOLEAN DEFAULT TRUE,
        custom_message TEXT,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
      )
    `);

    await client.query('COMMIT');
    console.log('✅ Configuration tables added successfully!');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Failed to add tables:', err.message);
  } finally {
    client.release();
    await pool.end();
  }
}

addMissing();
