import { pool } from '../src/database/db.js';
async function test() {
  const tables = await pool.query("SELECT tablename FROM pg_catalog.pg_tables WHERE schemaname != 'pg_catalog' AND schemaname != 'information_schema';");
  for (let row of tables.rows) {
      console.log('TABLE:', row.tablename);
      const cols = await pool.query(`SELECT column_name FROM information_schema.columns WHERE table_name = '${row.tablename}';`);
      console.log(cols.rows.map(r => r.column_name).join(', '));
  }
  pool.end();
}
test();
