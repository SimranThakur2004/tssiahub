import { pool } from '../src/database/db.js';

async function resetAndSetup() {
  try {
    console.log('🗑️ Dropping existing tables to ensure a clean state...');
    
    // Drop in correct order
    await pool.query('DROP TABLE IF EXISTS scanlogs CASCADE');
    await pool.query('DROP TABLE IF EXISTS void_pass CASCADE');
    await pool.query('DROP TABLE IF EXISTS participants CASCADE');
    await pool.query('DROP TABLE IF EXISTS customfields CASCADE');
    await pool.query('DROP TABLE IF EXISTS landingpageconfig CASCADE');
    await pool.query('DROP TABLE IF EXISTS ticketconfig CASCADE');
    await pool.query('DROP TABLE IF EXISTS successpageconfig CASCADE');
    await pool.query('DROP TABLE IF EXISTS users CASCADE');
    await pool.query('DROP TABLE IF EXISTS events CASCADE');

    console.log('🔄 Creating tables from current codebase schema (Postgres optimized)...');

    // 1. Events
    await pool.query(`
      CREATE TABLE events (
        id VARCHAR(255) PRIMARY KEY,
        title TEXT NOT NULL,
        date TEXT NOT NULL,
        starttime TEXT,
        enddate TEXT,
        endtime TEXT,
        address TEXT NOT NULL,
        description TEXT,
        imageurl TEXT,
        eventfor TEXT CHECK(eventfor IN ('members', 'all')),
        participantcount INT DEFAULT 0,
        createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedat TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 2. Users
    await pool.query(`
      CREATE TABLE users (
        id VARCHAR(255) PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        name TEXT NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('admin', 'verifier')),
        assignedeventid VARCHAR(255),
        assignedeventids TEXT DEFAULT '[]',
        schedules TEXT DEFAULT '[]',
        createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedat TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (assignedeventid) REFERENCES events(id) ON DELETE SET NULL
      )
    `);

    // 3. Participants
    await pool.query(`
      CREATE TABLE participants (
        id VARCHAR(255) PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT,
        eventid VARCHAR(255) NOT NULL,
        status TEXT DEFAULT 'registered' CHECK(status IN ('registered', 'verified', 'expired', 'invalid')),
        approvalstatus TEXT DEFAULT 'pending' CHECK(approvalstatus IN ('pending', 'approved', 'denied')),
        registeredat TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        verifiedat TIMESTAMP,
        qrcode TEXT UNIQUE NOT NULL,
        designation TEXT,
        organization TEXT,
        gstnumber TEXT,
        tssiamembershipnumber TEXT,
        customdata TEXT,
        FOREIGN KEY (eventid) REFERENCES events(id) ON DELETE CASCADE,
        UNIQUE(email, eventid)
      )
    `);

    // 4. Custom Fields
    await pool.query(`
      CREATE TABLE customfields (
        id VARCHAR(255) PRIMARY KEY,
        eventid VARCHAR(255) NOT NULL,
        label TEXT NOT NULL,
        type TEXT NOT NULL,
        placeholder TEXT,
        required INT DEFAULT 0,
        enabled INT DEFAULT 1,
        orderindex INT,
        options TEXT,
        createdat TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (eventid) REFERENCES events(id) ON DELETE CASCADE
      )
    `);

    // 5. Scan Logs
    await pool.query(`
      CREATE TABLE scanlogs (
        id VARCHAR(255) PRIMARY KEY,
        eventid VARCHAR(255) NOT NULL,
        verifierid VARCHAR(255) NOT NULL,
        participantid VARCHAR(255) NOT NULL,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (eventid) REFERENCES events(id) ON DELETE CASCADE,
        FOREIGN KEY (verifierid) REFERENCES users(id) ON DELETE SET NULL,
        FOREIGN KEY (participantid) REFERENCES participants(id) ON DELETE CASCADE
      )
    `);

    // 6. Landing Page Config
    await pool.query(`
      CREATE TABLE landingpageconfig (
        id VARCHAR(255) PRIMARY KEY,
        eventid VARCHAR(255) UNIQUE NOT NULL,
        herotitle TEXT,
        herosubtitle TEXT,
        showimage INT DEFAULT 1,
        showcountdown INT DEFAULT 1,
        showvenue INT DEFAULT 1,
        showschedule INT DEFAULT 1,
        themecolor TEXT,
        aboutevent TEXT,
        showmemberblock INT DEFAULT 1,
        sponsors TEXT,
        noticeblock TEXT,
        customsections TEXT,
        updatedat TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (eventid) REFERENCES events(id) ON DELETE CASCADE
      )
    `);

    // 7. Ticket Config
    await pool.query(`
      CREATE TABLE ticketconfig (
        id VARCHAR(255) PRIMARY KEY,
        eventid VARCHAR(255) UNIQUE NOT NULL,
        enabled INT DEFAULT 1,
        prefix TEXT,
        template TEXT DEFAULT 'standard',
        showqr INT DEFAULT 1,
        showlogo INT DEFAULT 1,
        custommessage TEXT,
        updatedat TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (eventid) REFERENCES events(id) ON DELETE CASCADE
      )
    `);

    // 8. Success Page Config
    await pool.query(`
      CREATE TABLE successpageconfig (
        id VARCHAR(255) PRIMARY KEY,
        eventid VARCHAR(255) UNIQUE NOT NULL,
        eventbrief TEXT,
        adminquote TEXT,
        customnotes TEXT,
        updatedat TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (eventid) REFERENCES events(id) ON DELETE CASCADE
      )
    `);

    console.log('✅ Correct PostgreSQL schema setup successful!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Schema setup failed:', error.message);
    process.exit(1);
  }
}

resetAndSetup();
