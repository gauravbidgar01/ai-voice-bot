const { Pool } = require('pg');
const env = require('./env');

let pool;

if (env.REPORTS_DATABASE_URL) {
  pool = new Pool({
    connectionString: env.REPORTS_DATABASE_URL,
  });

  pool.on('error', (err) => {
    console.error('Unexpected error on idle reports client', err);
  });
} else {
  console.warn('WARNING: REPORTS_DATABASE_URL is not set. Reports Agent operations will fail.');
}

const query = async (text, params) => {
  if (!pool) throw new Error('Reports Database not initialized');
  return pool.query(text, params);
};

module.exports = {
  query,
  pool,
};
