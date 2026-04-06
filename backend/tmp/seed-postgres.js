import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import db, { runAsync, getAsync } from '../src/database/db.js';

async function seed() {
  try {
    console.log('🌱 Seeding fresh sample data...');
    
    // Check if data already exists
    const countRow = await getAsync('SELECT COUNT(*) as count FROM events');
    if (countRow && parseInt(countRow.count) > 0) {
      console.log('⚠️ Data already exists. Skipping seed.');
      process.exit(0);
    }

    const hashedPassword = bcrypt.hashSync('password123', 10);

    // Create Sample Event
    const eventId = uuidv4();
    await runAsync(
      `INSERT INTO events (id, title, date, starttime, address, description, eventfor)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [eventId, 'Industry Excellence Expo 2026', '2026-05-20', '10:00', 'TSSIA Convention Center', 'Major industry meet.', 'all']
    );

    // Create Admin User
    await runAsync(
      `INSERT INTO users (id, email, password, name, role) VALUES (?, ?, ?, ?, ?)`,
      [uuidv4(), 'admin@tssiahub.com', hashedPassword, 'Master Admin', 'admin']
    );

    // Create Verifier User
    const verifierId = uuidv4();
    await runAsync(
      `INSERT INTO users (id, email, password, name, role, assignedeventid) VALUES (?, ?, ?, ?, ?, ?)`,
      [verifierId, 'verifier@tssiahub.com', hashedPassword, 'Security Team', 'verifier', eventId]
    );

    // Create Sample Participant
    const participantId = uuidv4();
    await runAsync(
      `INSERT INTO participants (id, name, email, eventid, status, approvalstatus, qrcode, organization)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [participantId, 'John Smith', 'john@gmail.com', eventId, 'registered', 'approved', `QR-${participantId.substring(0,8).toUpperCase()}`, 'Global Tech']
    );

    console.log('🏁 Seeding complete.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error.message);
    process.exit(1);
  }
}

seed();
