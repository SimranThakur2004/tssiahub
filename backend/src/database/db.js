import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbPath = join(__dirname, '../../data/events.db');

// Create data directory if it doesn't exist
const dataDir = join(__dirname, '../../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) console.error('Error opening database:', err.message);
  else console.log('Connected to SQLite database at', dbPath);
});

// Helper to run queries
const runAsync = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
};

const getAsync = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

// Create tables
db.serialize(() => {
  // Users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('admin', 'verifier', 'participant')),
      assignedEventId TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Events table
  db.run(`
    CREATE TABLE IF NOT EXISTS events (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      date TEXT NOT NULL,
      startTime TEXT,
      endDate TEXT,
      endTime TEXT,
      address TEXT NOT NULL,
      description TEXT,
      imageUrl TEXT,
      eventFor TEXT CHECK(eventFor IN ('members', 'all')),
      participantCount INTEGER DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Participants table
  db.run(`
    CREATE TABLE IF NOT EXISTS participants (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      eventId TEXT NOT NULL,
      eventName TEXT,
      status TEXT DEFAULT 'registered' CHECK(status IN ('registered', 'verified', 'expired', 'invalid')),
      approvalStatus TEXT DEFAULT 'pending' CHECK(approvalStatus IN ('pending', 'approved', 'denied')),
      registeredAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      verifiedAt DATETIME,
      qrCode TEXT UNIQUE NOT NULL,
      designation TEXT,
      organization TEXT,
      gstNumber TEXT,
      tssiaMembershipNumber TEXT,
      customData TEXT,
      FOREIGN KEY (eventId) REFERENCES events(id),
      UNIQUE(email, eventId)
    )
  `);

  // Custom fields table
  db.run(`
    CREATE TABLE IF NOT EXISTS customFields (
      id TEXT PRIMARY KEY,
      eventId TEXT NOT NULL,
      label TEXT NOT NULL,
      type TEXT NOT NULL,
      placeholder TEXT,
      required INTEGER DEFAULT 0,
      enabled INTEGER DEFAULT 1,
      orderIndex INTEGER,
      options TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (eventId) REFERENCES events(id)
    )
  `);

  // Verifier accounts table
  db.run(`
    CREATE TABLE IF NOT EXISTS verifierAccounts (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      assignedEventId TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (assignedEventId) REFERENCES events(id)
    )
  `);

  // Scan logs table
  db.run(`
    CREATE TABLE IF NOT EXISTS scanLogs (
      id TEXT PRIMARY KEY,
      eventId TEXT NOT NULL,
      verifierId TEXT NOT NULL,
      verifierEmail TEXT,
      participantId TEXT NOT NULL,
      participantName TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (eventId) REFERENCES events(id),
      FOREIGN KEY (participantId) REFERENCES participants(id)
    )
  `);

  // Admin table
  db.run(`
    CREATE TABLE IF NOT EXISTS admin (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Verifier table (New formal table as requested)
  db.run(`
    CREATE TABLE IF NOT EXISTS verifier (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      assignedEventId TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (assignedEventId) REFERENCES events(id)
    )
  `);

  // Void Pass table
  db.run(`
    CREATE TABLE IF NOT EXISTS void_pass (
      id TEXT PRIMARY KEY,
      participantId TEXT NOT NULL,
      reason TEXT,
      voidedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (participantId) REFERENCES participants(id)
    )
  `);

  // Landing page config table
  db.run(`
    CREATE TABLE IF NOT EXISTS landingPageConfig (
      id TEXT PRIMARY KEY,
      eventId TEXT UNIQUE NOT NULL,
      heroTitle TEXT,
      heroSubtitle TEXT,
      showImage INTEGER DEFAULT 1,
      showCountdown INTEGER DEFAULT 1,
      showVenue INTEGER DEFAULT 1,
      showSchedule INTEGER DEFAULT 1,
      customSections TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (eventId) REFERENCES events(id)
    )
  `);

  // Ticket config table
  db.run(`
    CREATE TABLE IF NOT EXISTS ticketConfig (
      id TEXT PRIMARY KEY,
      eventId TEXT UNIQUE NOT NULL,
      enabled INTEGER DEFAULT 1,
      prefix TEXT,
      template TEXT DEFAULT 'standard',
      showQR INTEGER DEFAULT 1,
      showLogo INTEGER DEFAULT 1,
      customMessage TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (eventId) REFERENCES events(id)
    )
  `);

  // Success page config table
  db.run(`
    CREATE TABLE IF NOT EXISTS successPageConfig (
      id TEXT PRIMARY KEY,
      eventId TEXT UNIQUE NOT NULL,
      eventBrief TEXT,
      adminQuote TEXT,
      customNotes TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (eventId) REFERENCES events(id)
    )
  `, (err) => {
    if (err) console.error('Error creating tables:', err.message);
    else {
      console.log('Database tables created successfully!');
      insertSampleData();
    }
  });
});

async function insertSampleData() {
  try {
    // Check if data already exists
    const countRow = await getAsync('SELECT COUNT(*) as count FROM events');
    
    if (countRow.count > 0) {
      console.log('Sample data already exists. Skipping insertion.');
      return;
    }

    const hashedPassword = bcrypt.hashSync('password123', 10);

    // Insert sample admin
    const adminId = uuidv4();
    await runAsync(
      `INSERT INTO users (id, email, password, name, role) VALUES (?, ?, ?, ?, ?)`,
      [adminId, 'admin@example.com', hashedPassword, 'Admin User', 'admin']
    );

    // Insert sample event
    const eventId = uuidv4();
    await runAsync(
      `INSERT INTO events (id, title, date, startTime, endDate, endTime, address, description, eventFor, participantCount)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [eventId, 'Annual Tech Conference 2026', '2026-04-15', '09:00', '2026-04-15', '17:00', 
       '123 Tech Street, Innovation Park, City, State', 'Join us for an exciting tech conference with industry experts.', 'all', 100]
    );

    // Insert sample verifier
    const verifierId = uuidv4();
    await runAsync(
      `INSERT INTO verifierAccounts (id, email, password, name, assignedEventId) VALUES (?, ?, ?, ?, ?)`,
      [verifierId, 'verifier@example.com', hashedPassword, 'Verifier Person', eventId]
    );

    // Insert sample participants
    const participants = [
      { name: 'John Doe', email: 'john@example.com', phone: '9876543210', designation: 'Software Engineer', organization: 'Tech Corp' },
      { name: 'Jane Smith', email: 'jane@example.com', phone: '9876543211', designation: 'Product Manager', organization: 'Tech Corp' },
      { name: 'Bob Wilson', email: 'bob@example.com', phone: '9876543212', designation: 'Designer', organization: 'Creative Studios' }
    ];

    for (const p of participants) {
      const participantId = uuidv4();
      const qrCode = `QR-${participantId.substring(0, 8).toUpperCase()}`;
      await runAsync(
        `INSERT INTO participants (id, name, email, phone, eventId, eventName, status, approvalStatus, qrCode, designation, organization)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [participantId, p.name, p.email, p.phone, eventId, 'Annual Tech Conference 2026', 'registered', 'approved', qrCode, p.designation, p.organization]
      );
    }

    // Insert custom fields
    const fieldLabels = ['Full Name', 'Email Address', 'Phone Number', 'Company', 'Comments'];
    const fieldTypes = ['text', 'email', 'tel', 'text', 'textarea'];
    
    for (let idx = 0; idx < fieldTypes.length; idx++) {
      const fieldId = uuidv4();
      await runAsync(
        `INSERT INTO customFields (id, eventId, label, type, placeholder, required, enabled, orderIndex)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [fieldId, eventId, fieldLabels[idx], fieldTypes[idx], `Enter ${fieldLabels[idx].toLowerCase()}`, idx === 0 ? 1 : 0, 1, idx]
      );
    }

    console.log('Sample data inserted successfully!');
  } catch (error) {
    console.error('Error inserting sample data:', error.message);
  }
}

export default db;
