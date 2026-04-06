import dotenv from 'dotenv';
import pkg from 'pg';
const { Pool } = pkg;
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Load environment variables
dotenv.config({ path: join(__dirname, '../../.env') });

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

// Test database connection
(async () => {
  try {
    const res = await pool.query('SELECT NOW()');
    console.log('✅ Connected to PostgreSQL database successfully at:', res.rows[0].now);
  } catch (err) {
    console.error('❌ Error connecting to PostgreSQL database:', err.message);
  }
})();

/**
 * Result row key mapper
 */
const keyMap = {
  starttime: 'startTime',
  enddate: 'endDate',
  endtime: 'endTime',
  imageurl: 'imageUrl',
  eventfor: 'eventFor',
  createdat: 'createdAt',
  updatedat: 'updatedAt',
  assignedeventid: 'assignedEventId',
  assignedeventids: 'assignedEventIds',
  eventid: 'eventId',
  event_id: 'eventId',
  eventname: 'eventName',
  organisation: 'organization',
  approvalstatus: 'approvalStatus',
  registeredat: 'registeredAt',
  registered_at: 'registeredAt',
  verifiedat: 'verifiedAt',
  verified_at: 'verifiedAt',
  qrcode: 'qrCode',
  qr_pass_code: 'qrCode',
  tssia_membership_id: 'tssiaMembershipNumber',
  gstnumber: 'gstNumber',
  gst_number: 'gstNumber',
  tssiamembershipnumber: 'tssiaMembershipNumber',
  tssia_membership_number: 'tssiaMembershipNumber',
  customdata: 'customData',
  orderindex: 'orderIndex',
  herotitle: 'heroTitle',
  hero_title: 'heroTitle',
  herosubtitle: 'heroSubtitle',
  hero_subtitle: 'heroSubtitle',
  showimage: 'showImage',
  show_image: 'showImage',
  showcountdown: 'showCountdown',
  show_countdown: 'showCountdown',
  showvenue: 'showVenue',
  show_venue: 'showVenue',
  showschedule: 'showSchedule',
  show_schedule: 'showSchedule',
  themecolor: 'themeColor',
  theme_color: 'themeColor',
  aboutevent: 'aboutEvent',
  about_event: 'aboutEvent',
  showmemberblock: 'showMemberBlock',
  show_member_block: 'showMemberBlock',
  noticeblock: 'noticeBlock',
  notice_block: 'noticeBlock',
  customsections: 'customSections',
  custom_sections: 'customSections',
  eventbrief: 'eventBrief',
  event_brief: 'eventBrief',
  adminquote: 'adminQuote',
  admin_quote: 'adminQuote',
  customnotes: 'customNotes',
  custom_notes: 'customNotes',
  participantid: 'participantId',
  participant_id: 'participantId',
  verifierid: 'verifierId',
  verifier_id: 'verifierId',
  verifiedby: 'verifiedBy',
  verified_by: 'verifiedBy',
  participantcount: 'participantCount'
};

const transformRow = (row) => {
  if (!row) return row;
  const newRow = {};
  for (const key in row) {
    const newKey = keyMap[key] || key;
    newRow[newKey] = row[key];
  }
  return newRow;
};

/**
 * SQL SYNTAX ADAPTER
 */
const prepareQuery = (sql, params = []) => {
  let paramCount = 0;
  const pgSql = sql.replace(/\?/g, () => `$${++paramCount}`);
  return { pgSql, pgParams: params };
};

export const runAsync = async (sql, params = []) => {
  const { pgSql, pgParams } = prepareQuery(sql, params);
  const result = await pool.query(pgSql, pgParams);
  // Emulate SQLite's result object
  return { lastID: null, changes: result.rowCount };
};

export const getAsync = async (sql, params = []) => {
  const { pgSql, pgParams } = prepareQuery(sql, params);
  const result = await pool.query(pgSql, pgParams);
  return transformRow(result.rows[0]);
};

export const allAsync = async (sql, params = []) => {
  const { pgSql, pgParams } = prepareQuery(sql, params);
  const result = await pool.query(pgSql, pgParams);
  return result.rows.map(transformRow) || [];
};

/**
 * DB WRAPPER (SQLite3 compatibility)
 */
const db = {
  run: function(sql, params, callback) {
    if (typeof params === 'function') { callback = params; params = []; }
    runAsync(sql, params)
      .then(res => {
        // Call with 'this' context like sqlite3
        if (callback) callback.call(res, null);
      })
      .catch(err => {
        if (callback) callback(err);
      });
  },
  get: function(sql, params, callback) {
    if (typeof params === 'function') { callback = params; params = []; }
    getAsync(sql, params)
      .then(res => {
        if (callback) callback(null, res);
      })
      .catch(err => {
        if (callback) callback(err);
      });
  },
  all: function(sql, params, callback) {
    if (typeof params === 'function') { callback = params; params = []; }
    allAsync(sql, params)
      .then(res => {
        if (callback) callback(null, res);
      })
      .catch(err => {
        if (callback) callback(err);
      });
  },
  serialize: function(callback) {
    // SQLite's serialize just runs the callback immediately
    callback();
  }
};

export default db;
export { pool, transformRow };
