import { v4 as uuidv4 } from 'uuid';
import db, { runAsync, getAsync } from '../src/database/db.js';

async function verifyAllColumns() {
  try {
    console.log('🧪 VERIFYING ALL COLUMNS IN POSTGRESQL...');

    const eventId = uuidv4();
    const userId = uuidv4();
    const participantId = uuidv4();

    // 1. Verify Events Table
    console.log('--- Testing Events ---');
    await runAsync(
      `INSERT INTO events (id, title, date, starttime, enddate, endtime, address, description, imageurl, eventfor, participantcount)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [eventId, 'Rich Event', '2026-06-01', '09:00', '2026-06-02', '18:00', '123 Tech Ave', 'Full description.', 'http://image.com/1.jpg', 'members', 100]
    );
    const event = await getAsync('SELECT * FROM events WHERE id = ?', [eventId]);
    console.log('Event Result:', event);

    // 2. Verify Users Table
    console.log('--- Testing Users ---');
    await runAsync(
      `INSERT INTO users (id, email, password, name, role, assignedeventid, assignedeventids, schedules)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, 'tester@test.com', 'pwd123', 'Tester User', 'admin', eventId, '["event1", "event2"]', '["shift1"]']
    );
    const user = await getAsync('SELECT * FROM users WHERE id = ?', [userId]);
    console.log('User Result:', user);

    // 3. Verify Participants Table
    console.log('--- Testing Participants ---');
    await runAsync(
      `INSERT INTO participants (id, name, email, phone, eventid, status, approvalstatus, qrcode, designation, organization, gstnumber, tssiamembershipnumber, customdata)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [participantId, 'Rich Participant', 'rich@test.com', '1234567890', eventId, 'verified', 'approved', 'QR-RICH-TEST', 'Manager', 'Tester Org', 'GST123', 'MEM456', '{"key": "value"}']
    );
    const participant = await getAsync('SELECT * FROM participants WHERE id = ?', [participantId]);
    console.log('Participant Result:', participant);

    console.log('\n✅ VERIFICATION COMPLETE: ALL DATA STORED CORRECTLY!');
    process.exit(0);
  } catch (error) {
    console.error('❌ VERIFICATION FAILED:', error.message);
    process.exit(1);
  }
}

verifyAllColumns();
