
const { Pool } = require('pg'); 
const pool = new Pool({ 
  user: 'postgres', 
  host: 'localhost', 
  database: 'tssia_db', 
  password: 'sim1', 
  port: 5432 
}); 
pool.query("SELECT * FROM participants WHERE email = 'amit.kumar.final@test.com'", (err, res) => { 
  if (err) console.error(err);
  else console.log(JSON.stringify(res.rows[0], null, 2)); 
  pool.end(); 
});
