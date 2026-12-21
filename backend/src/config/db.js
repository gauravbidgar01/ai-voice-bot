const { Pool } = require('pg');
const env = require('./env');

let pool;

if (env.DATABASE_URL) {
  pool = new Pool({
    connectionString: env.DATABASE_URL,
  });

  pool.on('error', (err) => {
    console.error('Unexpected error on idle client', err);
    process.exit(-1);
  });
} else {
  console.warn('WARNING: DATABASE_URL is not set. Database operations will fail.');
}

const query = async (text, params) => {
  if (!pool) throw new Error('Database not initialized');
  return pool.query(text, params);
};

module.exports = {
  query,
  pool,
};
