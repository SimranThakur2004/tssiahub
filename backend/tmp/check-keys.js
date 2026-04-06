import { pool } from '../src/database/db.js';
async function test() {
  const roles = await pool.query("SELECT * FROM roles;");
  console.log('Roles:', roles.rows);
  const reg = await pool.query("SELECT * FROM registration_status;");
  console.log('Registration Status:', reg.rows);
  const att = await pool.query("SELECT * FROM attendance_status;");
  console.log('Attendance Status:', att.rows);
  const admin = await pool.query("SELECT id FROM users LIMIT 1;");
  console.log('Admin:', admin.rows);
  pool.end();
}
test();
