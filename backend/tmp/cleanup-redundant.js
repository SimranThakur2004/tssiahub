import { pool } from '../src/database/db.js';

async function cleanupRedundantTables() {
  const redundantTables = [
    'roles',
    'events_v2_normalized',
    'images',
    'users_v2_normalized',
    'event_target_map',
    'event_targets',
    'registration_status',
    'attendance_status',
    'event_participant_field_settings',
    'ticket_templates',
    'tickets',
    'success_pages',
    'field_types',
    'custom_fields',
    'participant_custom_values',
    'scan_logs'
  ];

  try {
    for (const table of redundantTables) {
      console.log(`🗑️ Dropping redundant table: ${table}...`);
      await pool.query(`DROP TABLE IF EXISTS ${table} CASCADE`);
    }
    console.log('✅ Cleanup successful!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Cleanup failed:', error.message);
    process.exit(1);
  }
}

cleanupRedundantTables();
