const db = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const env = require('../config/env');

const authService = {
  register: async (name, email, password) => {
    // Check if user exists
    const existing = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      throw new Error('User already exists');
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const res = await db.query(
      'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email, preferred_language',
      [name, email, password_hash]
    );

    const user = res.rows[0];
    const token = jwt.sign({ id: user.id }, env.JWT_SECRET, { expiresIn: '7d' });

    return { user, token };
  },

  login: async (email, password) => {
    const res = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    if (res.rows.length === 0) {
      throw new Error('Invalid credentials');
    }

    const user = res.rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    
    if (!isMatch) {
      throw new Error('Invalid credentials');
    }

    const token = jwt.sign({ id: user.id }, env.JWT_SECRET, { expiresIn: '7d' });
    delete user.password_hash; // don't send back hash

    return { user, token };
  },

  verifyToken: (token) => {
    try {
      return jwt.verify(token, env.JWT_SECRET);
    } catch (err) {
      return null;
    }
  },
  
  getUserById: async (id) => {
    const res = await db.query('SELECT id, name, email, preferred_language FROM users WHERE id = $1', [id]);
    return res.rows[0];
  }
};

module.exports = authService;
