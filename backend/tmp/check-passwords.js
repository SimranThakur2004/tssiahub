import { pool } from '../src/database/db.js';

async function checkPasswords() {
  try {
    const res = await pool.query('SELECT u.id, u.email, u.password, r.name as role FROM users u JOIN roles r ON u.role_id = r.id');
    console.log('--- USERS ---');
    res.rows.forEach(r => {
      const isHashed = r.password.startsWith('$2a$') || r.password.startsWith('$2b$');
      console.log(`${r.email} (${r.role}): ${isHashed ? '[HASHED]' : '[PLAIN]'} -> ${r.password}`);
    });
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
}

checkPasswords();
