const { query } = require('../config/database');

class Post {
  static async create(postData) {
    const { user_id, title, content, image } = postData;
    const sql = 'INSERT INTO posts (user_id, title, content, image) VALUES (?, ?, ?, ?)';
    const result = await query(sql, [user_id, title, content, image]);
    return result.insertId;
  }

  static async findById(id) {
    const sql = `
      SELECT p.*, u.username, u.avatar,
        (SELECT COUNT(*) FROM post_likes WHERE post_id = p.id) as likes_count,
        (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comments_count
      FROM posts p
      JOIN users u ON p.user_id = u.id
      WHERE p.id = ?
    `;
    const results = await query(sql, [id]);
    return results[0] || null;
  }

  static async findAll(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const sql = `
      SELECT p.*, u.username, u.avatar,
        (SELECT COUNT(*) FROM post_likes WHERE post_id = p.id) as likes_count,
        (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comments_count
      FROM posts p
      JOIN users u ON p.user_id = u.id
      ORDER BY p.created_at DESC
      LIMIT ? OFFSET ?
    `;
    return await query(sql, [limit, offset]);
  }

  static async findByUserId(userId, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const sql = `
      SELECT p.*, u.username, u.avatar,
        (SELECT COUNT(*) FROM post_likes WHERE post_id = p.id) as likes_count,
        (SELECT COUNT(*) FROM comments WHERE post_id = p.id) as comments_count
      FROM posts p
      JOIN users u ON p.user_id = u.id
      WHERE p.user_id = ?
      ORDER BY p.created_at DESC
      LIMIT ? OFFSET ?
    `;
    return await query(sql, [userId, limit, offset]);
  }

  static async update(id, updateData) {
    const fields = [];
    const values = [];
    
    for (const [key, value] of Object.entries(updateData)) {
      if (value !== undefined && key !== 'user_id') {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    }
    
    if (fields.length === 0) return false;
    
    values.push(id);
    const sql = `UPDATE posts SET ${fields.join(', ')} WHERE id = ?`;
    await query(sql, values);
    return true;
  }

  static async delete(id) {
    const sql = 'DELETE FROM posts WHERE id = ?';
    const result = await query(sql, [id]);
    return result.affectedRows > 0;
  }

  static async like(postId, userId) {
    const checkSql = 'SELECT id FROM post_likes WHERE post_id = ? AND user_id = ?';
    const existing = await query(checkSql, [postId, userId]);
    
    if (existing.length > 0) {
      const unlikeSql = 'DELETE FROM post_likes WHERE post_id = ? AND user_id = ?';
      await query(unlikeSql, [postId, userId]);
      const updateSql = 'UPDATE posts SET likes_count = likes_count - 1 WHERE id = ?';
      await query(updateSql, [postId]);
      return false;
    } else {
      const likeSql = 'INSERT INTO post_likes (post_id, user_id) VALUES (?, ?)';
      await query(likeSql, [postId, userId]);
      const updateSql = 'UPDATE posts SET likes_count = likes_count + 1 WHERE id = ?';
      await query(updateSql, [postId]);
      return true;
    }
  }

  static async checkLiked(postId, userId) {
    const sql = 'SELECT id FROM post_likes WHERE post_id = ? AND user_id = ?';
    const results = await query(sql, [postId, userId]);
    return results.length > 0;
  }
}

module.exports = Post;
