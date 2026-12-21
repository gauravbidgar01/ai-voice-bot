const db = require('../config/db');

const memoryService = {
  addMemory: async (userId, key, value, type, importance = 1, confidence = 1.0, conversationId = null) => {
    // Upsert memory based on key per user to prevent duplicate keys for things like "name"
    // Wait, let's just insert for now, or update if key exists. Let's do an upsert.
    const checkRes = await db.query(
      'SELECT id FROM memories WHERE user_id = $1 AND memory_key = $2',
      [userId, key]
    );

    if (checkRes.rows.length > 0) {
      const res = await db.query(
        `UPDATE memories 
         SET memory_value = $1, memory_type = $2, importance = $3, confidence = $4, conversation_id = $5, updated_at = CURRENT_TIMESTAMP 
         WHERE id = $6 RETURNING *`,
        [value, type, importance, confidence, conversationId, checkRes.rows[0].id]
      );
      return res.rows[0];
    } else {
      const res = await db.query(
        `INSERT INTO memories (user_id, memory_key, memory_value, memory_type, importance, confidence, conversation_id) 
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
        [userId, key, value, type, importance, confidence, conversationId]
      );
      return res.rows[0];
    }
  },

  getMemoriesByUser: async (userId) => {
    const res = await db.query(
      'SELECT * FROM memories WHERE user_id = $1 ORDER BY importance DESC, updated_at DESC',
      [userId]
    );
    return res.rows;
  },

  deleteMemory: async (id, userId) => {
    await db.query(
      'DELETE FROM memories WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
  },

  updateMemory: async (id, userId, value) => {
    const res = await db.query(
      'UPDATE memories SET memory_value = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 AND user_id = $3 RETURNING *',
      [value, id, userId]
    );
    return res.rows[0];
  }
};

module.exports = memoryService;
