
import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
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

async function setup() {
  try {
    const res = await pool.query('SELECT * FROM users WHERE email = $1', ['admin@tssia.com']);
    if (res.rows.length === 0) {
      const hashed = await bcrypt.hash('password123', 10);
      await pool.query(
        'INSERT INTO users (id, name, email, password, role_id, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)',
        [uuidv4(), 'Admin User', 'admin@tssia.com', hashed, 1]
      );
      console.log('✅ Admin user added: admin@tssia.com / password123');
    } else {
      console.log('✅ Admin user already exists.');
    }
  } catch (err) {
    console.error(err);
  } finally {
    await pool.end();
  }
}

setup();
