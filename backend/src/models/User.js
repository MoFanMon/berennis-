const { query } = require('../config/database');

class User {
  static async create(userData) {
    const { username, email, password } = userData;
    const sql = 'INSERT INTO users (username, email, password) VALUES (?, ?, ?)';
    const result = await query(sql, [username, email, password]);
    return result.insertId;
  }

  static async findById(id) {
    const sql = 'SELECT id, username, email, avatar, bio, created_at FROM users WHERE id = ?';
    const results = await query(sql, [id]);
    return results[0] || null;
  }

  static async findByEmail(email) {
    const sql = 'SELECT * FROM users WHERE email = ?';
    const results = await query(sql, [email]);
    return results[0] || null;
  }

  static async findByUsername(username) {
    const sql = 'SELECT id, username, email, avatar, bio, created_at FROM users WHERE username = ?';
    const results = await query(sql, [username]);
    return results[0] || null;
  }

  static async update(id, updateData) {
    const fields = [];
    const values = [];
    
    for (const [key, value] of Object.entries(updateData)) {
      if (value !== undefined) {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    }
    
    if (fields.length === 0) return false;
    
    values.push(id);
    const sql = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
    await query(sql, values);
    return true;
  }

  static async getAll(page = 1, limit = 20) {
    const offset = (page - 1) * limit;
    const sql = 'SELECT id, username, email, avatar, bio, created_at FROM users LIMIT ? OFFSET ?';
    const results = await query(sql, [limit, offset]);
    return results;
  }

  static async search(keyword) {
    const sql = 'SELECT id, username, avatar, bio FROM users WHERE username LIKE ? LIMIT 50';
    const results = await query(sql, [`%${keyword}%`]);
    return results;
  }
}

module.exports = User;
