const db = require('../config/db');

const conversationService = {
  createConversation: async (userId, title = 'New Conversation') => {
    const res = await db.query(
      'INSERT INTO conversations (user_id, title) VALUES ($1, $2) RETURNING *',
      [userId, title]
    );
    return res.rows[0];
  },

  getConversationsByUser: async (userId) => {
    const res = await db.query(
      'SELECT * FROM conversations WHERE user_id = $1 ORDER BY updated_at DESC',
      [userId]
    );
    return res.rows;
  },

  getConversationById: async (id, userId) => {
    const res = await db.query(
      'SELECT * FROM conversations WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
    return res.rows[0];
  },

  deleteConversation: async (id, userId) => {
    await db.query(
      'DELETE FROM conversations WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
  },

  addMessage: async (conversationId, role, content, language = 'auto', messageType = 'text') => {
    const res = await db.query(
      `INSERT INTO messages (conversation_id, role, content, language, message_type) 
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [conversationId, role, content, language, messageType]
    );
    // Update conversation updated_at
    await db.query(
      'UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = $1',
      [conversationId]
    );
    return res.rows[0];
  },

  getMessagesByConversation: async (conversationId) => {
    const res = await db.query(
      'SELECT * FROM messages WHERE conversation_id = $1 ORDER BY created_at ASC',
      [conversationId]
    );
    return res.rows;
  }
};

module.exports = conversationService;
