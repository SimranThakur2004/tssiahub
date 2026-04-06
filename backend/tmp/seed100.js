import { pool } from '../src/database/db.js';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';

async function seed100Rows() {
  try {
    console.log('Seeding 100 rows into each table...');
    
    const events = [];
    for (let i = 0; i < 100; i++) {
        events.push({
            id: uuidv4(),
            title: `Seed Event ${i + 1}`,
            date: `2026-10-${(i % 28 + 1).toString().padStart(2, '0')}`,
            address: `Seed Address ${i + 1}`,
            description: `Seeded event description ${i + 1}`,
            eventfor: i % 2 === 0 ? 'members' : 'all'
        });
    }

    // Insert Events
    for (let i = 0; i < events.length; i++) {
        await pool.query(
            "INSERT INTO events (id, title, date, address, description, eventfor) VALUES ($1, $2, $3, $4, $5, $6)",
            [events[i].id, events[i].title, events[i].date, events[i].address, events[i].description, events[i].eventfor]
        );
    }
    console.log('✅ Inserted 100 events');

    const users = [];
    const password = await bcrypt.hash('password123', 10);
    for (let i = 0; i < 100; i++) {
        users.push({
            id: uuidv4(),
            email: `seededuser${i + 1}@example.com`,
            name: `Seeded User ${i + 1}`,
            role: i < 10 ? 'admin' : 'verifier',
            assignedeventid: events[i].id
        });
    }

    // Insert Users
    for (let i = 0; i < users.length; i++) {
        await pool.query(
            "INSERT INTO users (id, email, password, name, role, assignedeventid) VALUES ($1, $2, $3, $4, $5, $6)",
            [users[i].id, users[i].email, password, users[i].name, users[i].role, users[i].assignedeventid]
        );
    }
    console.log('✅ Inserted 100 users');

    const participants = [];
    for (let i = 0; i < 100; i++) {
        participants.push({
            id: uuidv4(),
            name: `Seeded Participant ${i + 1}`,
            email: `participant${i + 1}@example.com`,
            eventid: events[i].id,
            qrcode: `QR-SEED-${i + 1}-${uuidv4().substring(0,8)}`,
            approvalstatus: 'approved'
        });
    }

    // Insert Participants
    for (let i = 0; i < participants.length; i++) {
        await pool.query(
            "INSERT INTO participants (id, name, email, eventid, qrcode, approvalstatus) VALUES ($1, $2, $3, $4, $5, $6)",
            [participants[i].id, participants[i].name, participants[i].email, participants[i].eventid, participants[i].qrcode, participants[i].approvalstatus]
        );
    }
    console.log('✅ Inserted 100 participants');

    // Custom Fields
    for (let i = 0; i < 100; i++) {
        await pool.query(
            "INSERT INTO customfields (id, eventid, label, type) VALUES ($1, $2, $3, $4)",
            [uuidv4(), events[i].id, `Seeded Field ${i + 1}`, 'text']
        );
    }
    console.log('✅ Inserted 100 custom fields');

    // Scan Logs
    for (let i = 0; i < 100; i++) {
        // Need to link to an event, verifier, and participant
        const verifier = users.find(u => u.role === 'verifier') || users[0];
        await pool.query(
            "INSERT INTO scanlogs (id, eventid, verifierid, participantid) VALUES ($1, $2, $3, $4)",
            [uuidv4(), participants[i].eventid, verifier.id, participants[i].id]
        );
    }
    console.log('✅ Inserted 100 scan logs');

    // Configs
    for (let i = 0; i < 100; i++) {
        await pool.query(
            "INSERT INTO landingpageconfig (id, eventid, herotitle) VALUES ($1, $2, $3)",
            [uuidv4(), events[i].id, `Landing Page ${i + 1}`]
        );
        
        await pool.query(
            "INSERT INTO ticketconfig (id, eventid, prefix) VALUES ($1, $2, $3)",
            [uuidv4(), events[i].id, `TKT-${i}`]
        );
        
        await pool.query(
            "INSERT INTO successpageconfig (id, eventid, eventbrief) VALUES ($1, $2, $3)",
            [uuidv4(), events[i].id, `Success Page ${i + 1}`]
        );
    }
    console.log('✅ Inserted 100 config rows in landingpage/ticket/success tables');

    console.log('🎉 Seeding complete.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed100Rows();
