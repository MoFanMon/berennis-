const { query } = require('../config/database');

class Comment {
  static async create(commentData) {
    const { post_id, user_id, content } = commentData;
    const sql = 'INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)';
    const result = await query(sql, [post_id, user_id, content]);
    
    await query('UPDATE posts SET comments_count = comments_count + 1 WHERE id = ?', [post_id]);
    
    return result.insertId;
  }

  static async findById(id) {
    const sql = `
      SELECT c.*, u.username, u.avatar
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.id = ?
    `;
    const results = await query(sql, [id]);
    return results[0] || null;
  }

  static async findByPostId(postId, page = 1, limit = 50) {
    const offset = (page - 1) * limit;
    const sql = `
      SELECT c.*, u.username, u.avatar
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.post_id = ?
      ORDER BY c.created_at ASC
      LIMIT ? OFFSET ?
    `;
    return await query(sql, [postId, limit, offset]);
  }

  static async update(id, content) {
    const sql = 'UPDATE comments SET content = ? WHERE id = ?';
    const result = await query(sql, [content, id]);
    return result.affectedRows > 0;
  }

  static async delete(id) {
    const comment = await this.findById(id);
    if (!comment) return false;
    
    const sql = 'DELETE FROM comments WHERE id = ?';
    const result = await query(sql, [id]);
    
    if (result.affectedRows > 0) {
      await query('UPDATE posts SET comments_count = comments_count - 1 WHERE id = ?', [comment.post_id]);
    }
    
    return result.affectedRows > 0;
  }
}

module.exports = Comment;
