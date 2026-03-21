import './db.js';

console.log('\n✅ Database initialization completed!');
console.log('Tables created and sample data inserted.\n');

// Give DB time to settle then exit
setTimeout(() => {
  process.exit(0);
}, 1000);
