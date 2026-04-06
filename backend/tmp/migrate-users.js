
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

async function migrateUsers() {
  try {
    console.log('Migrating users table...');
    
    // Add columns if they don't exist
    await pool.query(`
      ALTER TABLE users 
      ADD COLUMN IF NOT EXISTS assignedeventid UUID,
      ADD COLUMN IF NOT EXISTS assignedeventids JSONB DEFAULT '[]',
      ADD COLUMN IF NOT EXISTS schedules JSONB DEFAULT '[]';
    `);
    
    console.log('✅ Users table migrated successfully.');
  } catch (err) {
    console.error('❌ Migration failed:', err.message);
  } finally {
    await pool.end();
  }
}

migrateUsers();
