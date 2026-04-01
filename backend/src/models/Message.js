const { query } = require('../config/database');

class Message {
  static async create(messageData) {
    const { sender_id, receiver_id, content } = messageData;
    const sql = 'INSERT INTO private_messages (sender_id, receiver_id, content) VALUES (?, ?, ?)';
    const result = await query(sql, [sender_id, receiver_id, content]);
    return result.insertId;
  }

  static async findById(id) {
    const sql = `
      SELECT m.*, 
        sender.username as sender_username, sender.avatar as sender_avatar,
        receiver.username as receiver_username, receiver.avatar as receiver_avatar
      FROM private_messages m
      JOIN users sender ON m.sender_id = sender.id
      JOIN users receiver ON m.receiver_id = receiver.id
      WHERE m.id = ?
    `;
    const results = await query(sql, [id]);
    return results[0] || null;
  }

  static async getConversation(userId1, userId2, page = 1, limit = 50) {
    const offset = (page - 1) * limit;
    const sql = `
      SELECT m.*, 
        sender.username as sender_username, sender.avatar as sender_avatar,
        receiver.username as receiver_username, receiver.avatar as receiver_avatar
      FROM private_messages m
      JOIN users sender ON m.sender_id = sender.id
      JOIN users receiver ON m.receiver_id = receiver.id
      WHERE (m.sender_id = ? AND m.receiver_id = ?)
         OR (m.sender_id = ? AND m.receiver_id = ?)
      ORDER BY m.created_at ASC
      LIMIT ? OFFSET ?
    `;
    return await query(sql, [userId1, userId2, userId2, userId1, limit, offset]);
  }

  static async getConversationsList(userId) {
    const sql = `
      SELECT 
        m.*,
        sender.username as sender_username, sender.avatar as sender_avatar,
        receiver.username as receiver_username, receiver.avatar as receiver_avatar,
        (SELECT COUNT(*) FROM private_messages WHERE sender_id = 
          CASE WHEN m.sender_id = ? THEN m.receiver_id ELSE m.sender_id END
          AND receiver_id = ? AND read_status = FALSE) as unread_count
      FROM private_messages m
      JOIN users sender ON m.sender_id = sender.id
      JOIN users receiver ON m.receiver_id = receiver.id
      WHERE m.sender_id = ? OR m.receiver_id = ?
      ORDER BY m.created_at DESC
    `;
    return await query(sql, [userId, userId, userId, userId]);
  }

  static async markAsRead(senderId, receiverId) {
    const sql = 'UPDATE private_messages SET read_status = TRUE WHERE sender_id = ? AND receiver_id = ?';
    await query(sql, [senderId, receiverId]);
  }

  static async getUnreadCount(userId) {
    const sql = 'SELECT COUNT(*) as count FROM private_messages WHERE receiver_id = ? AND read_status = FALSE';
    const results = await query(sql, [userId]);
    return results[0].count;
  }
}

module.exports = Message;
