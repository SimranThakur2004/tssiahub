import { pool } from '../src/database/db.js';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';

async function seed() {
  try {
    console.log('Seeding normalized db...');
    const adminIdQuery = await pool.query("SELECT id FROM users WHERE role_id = 1 LIMIT 1;");
    const adminId = adminIdQuery.rows.length > 0 ? adminIdQuery.rows[0].id : null;

    // Users
    const password = await bcrypt.hash('password123', 10);
    const users = [];
    for (let i = 0; i < 100; i++) {
      const u = {
        id: uuidv4(),
        name: `Seeded Verifier ${i+1}`,
        email: `verifier${i+1}_${Date.now()}@example.com`,
        password,
        role_id: 2
      };
      users.push(u);
      await pool.query("INSERT INTO users (id, name, email, password, role_id) VALUES ($1, $2, $3, $4, $5)", [u.id, u.name, u.email, u.password, u.role_id]);
    }

    // Events
    const events = [];
    for (let i = 0; i < 100; i++) {
        const e = {
            id: uuidv4(),
            name: `Seeded Event ${i+1}`,
            start_datetime: `2026-10-${(i%28+1).toString().padStart(2, '0')} 09:00:00`,
            end_datetime: `2026-10-${(i%28+1).toString().padStart(2, '0')} 18:00:00`,
            address: `Seeded Address ${i+1}`,
            description: `This is seeded event ${i+1}`,
            created_by: adminId || users[0].id
        };
        events.push(e);
        await pool.query("INSERT INTO events (id, name, start_datetime, end_datetime, address, description, created_by) VALUES ($1, $2, $3, $4, $5, $6, $7)",
           [e.id, e.name, e.start_datetime, e.end_datetime, e.address, e.description, e.created_by]);
    }

    // Participants and associated tables
    const participants = [];
    for (let i = 0; i < 100; i++) {
        const ev = events[i % events.length];
        const p = {
            id: uuidv4(),
            event_id: ev.id,
            name: `Seeded Participant ${i+1}`,
            email: `part${i+1}_${Date.now()}@example.com`,
            phone: `55500${i.toString().padStart(3, '0')}`,
            registration_status_id: 2, // approved
            attendance_status_id: 1, // registered
            qr_pass_code: `QR-SEED-${i+1}-${Date.now()}`
        };
        participants.push(p);
        await pool.query("INSERT INTO participants (id, event_id, name, email, phone, registration_status_id, attendance_status_id, qr_pass_code) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)",
            [p.id, p.event_id, p.name, p.email, p.phone, p.registration_status_id, p.attendance_status_id, p.qr_pass_code]);

        // Ticket
        await pool.query("INSERT INTO tickets (id, participant_id, qr_code) VALUES ($1, $2, $3)", 
            [uuidv4(), p.id, p.qr_pass_code]);

        // Scan Log
        await pool.query("INSERT INTO scan_logs (id, event_id, participant_id) VALUES ($1, $2, $3)", 
            [uuidv4(), ev.id, p.id]);
    }

    // Configs and custom fields
    for (let i = 0; i < 100; i++) {
        const ev = events[i];

        await pool.query("INSERT INTO landing_page_configurations (id, event_id, hero_title) VALUES ($1, $2, $3)",
            [uuidv4(), ev.id, `Landing Title ${i+1}`]);

        await pool.query("INSERT INTO ticket_configurations (id, event_id, prefix) VALUES ($1, $2, $3)",
            [uuidv4(), ev.id, `TK${i}`]);

        await pool.query("INSERT INTO success_pages (id, event_id, description) VALUES ($1, $2, $3)",
            [uuidv4(), ev.id, `Success desc ${i+1}`]);

        await pool.query("INSERT INTO custom_fields (id, event_id, field_name, field_type_id) VALUES ($1, $2, $3, $4)",
            [uuidv4(), ev.id, `CustomField${i}`, 1]);
    }

    console.log('✅ Seeded 100 rows into tables successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}
seed();
