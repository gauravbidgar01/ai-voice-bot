const db = require('../config/reports-db');

const getDatabaseInfo = async () => {
  const result = await db.query(`
    SELECT count(*) as count
    FROM information_schema.tables
    WHERE table_schema = 'public'
  `);
  return {
    success: true,
    message: `The reports database contains ${result.rows[0].count} tables.`
  };
};

const getTableInfo = async (tableName) => {
  try {
    const result = await db.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = $1
    `, [tableName]);
    
    if (result.rows.length === 0) {
      return { success: false, error: `Table '${tableName}' not found in the reports database.` };
    }
    
    return { success: true, columns: result.rows };
  } catch (err) {
    return { success: false, error: err.message };
  }
};

const countRecords = async (tableName) => {
  try {
    // Validate table exists to prevent SQL injection on table name
    const tableCheck = await db.query(`
      SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = $1
    `, [tableName]);
    
    if (tableCheck.rows.length === 0) {
      return { success: false, error: `Table '${tableName}' not found.` };
    }
    
    // Safe to use tableName since we validated it
    const result = await db.query(`SELECT count(*) as count FROM "${tableName}"`);
    return { success: true, count: parseInt(result.rows[0].count, 10) };
  } catch (err) {
    return { success: false, error: err.message };
  }
};

const searchRecords = async (tableName, limit = 10) => {
  try {
    const tableCheck = await db.query(`SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = $1`, [tableName]);
    if (tableCheck.rows.length === 0) return { success: false, error: `Table '${tableName}' not found.` };
    
    const result = await db.query(`SELECT * FROM "${tableName}" LIMIT $1`, [Math.min(limit, 50)]);
    return { success: true, rows: result.rows, limit };
  } catch (err) {
    return { success: false, error: err.message };
  }
};

const createRequest = async (type, description) => {
  try {
    const result = await db.query(`
      INSERT INTO requests (type, description, status, priority, created_at)
      VALUES ($1, $2, 'Pending', 'Medium', NOW())
      RETURNING id
    `, [type, description]);
    
    return { success: true, request_id: result.rows[0].id };
  } catch (err) {
    return { success: false, error: err.message };
  }
};

module.exports = {
  getDatabaseInfo,
  getTableInfo,
  countRecords,
  searchRecords,
  createRequest
};
