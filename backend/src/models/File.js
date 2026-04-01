const { query } = require('../config/database');

class File {
  static async create(fileData) {
    const { user_id, filename, original_name, file_path, file_size, mime_type } = fileData;
    const sql = 'INSERT INTO file_uploads (user_id, filename, original_name, file_path, file_size, mime_type) VALUES (?, ?, ?, ?, ?, ?)';
    const result = await query(sql, [user_id, filename, original_name, file_path, file_size, mime_type]);
    return result.insertId;
  }

  static async findById(id) {
    const sql = 'SELECT * FROM file_uploads WHERE id = ?';
    const results = await query(sql, [id]);
    return results[0] || null;
  }

  static async findByUserId(userId) {
    const sql = 'SELECT * FROM file_uploads WHERE user_id = ? ORDER BY created_at DESC';
    return await query(sql, [userId]);
  }

  static async delete(id, userId) {
    const sql = 'DELETE FROM file_uploads WHERE id = ? AND user_id = ?';
    const result = await query(sql, [id, userId]);
    return result.affectedRows > 0;
  }
}

module.exports = File;
