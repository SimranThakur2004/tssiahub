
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

async function checkRef() {
  try {
    const regStatus = await pool.query('SELECT * FROM registration_status');
    console.log('Registration Statuses:', regStatus.rows);

    const attStatus = await pool.query('SELECT * FROM attendance_status');
    console.log('Attendance Statuses:', attStatus.rows);

    const roles = await pool.query('SELECT * FROM roles');
    console.log('Roles:', roles.rows);
    
    const fieldTypes = await pool.query('SELECT * FROM field_types');
    console.log('Field Types:', fieldTypes.rows);

  } catch (err) {
    console.error(err);
  } finally {
    await pool.end();
  }
}

checkRef();
