import { pool } from '../src/database/db.js';
import bcrypt from 'bcryptjs';

async function migratePasswords() {
  try {
    const res = await pool.query('SELECT id, password FROM users');
    let count = 0;
    for (const user of res.rows) {
      const isAlreadyHashed = user.password.startsWith('$2a$') || user.password.startsWith('$2b$');
      if (!isAlreadyHashed) {
        const salt = await bcrypt.genSalt(10);
        const hashed = await bcrypt.hash(user.password, salt);
        await pool.query('UPDATE users SET password = $1 WHERE id = $2', [hashed, user.id]);
        console.log(`✅ Hashed password for user ID: ${user.id}`);
        count++;
      }
    }
    console.log(`--- Migration complete. ${count} passwords hashed. ---`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

migratePasswords();
