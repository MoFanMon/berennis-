const Message = require('../models/Message');

class MessageService {
  static async sendMessage(senderId, receiverId, content) {
    const messageId = await Message.create({
      sender_id: senderId,
      receiver_id: receiverId,
      content
    });
    return await Message.findById(messageId);
  }

  static async getConversation(userId1, userId2, page = 1, limit = 50) {
    return await Message.getConversation(userId1, userId2, page, limit);
  }

  static async getConversationsList(userId) {
    return await Message.getConversationsList(userId);
  }

  static async markAsRead(senderId, receiverId) {
    await Message.markAsRead(senderId, receiverId);
  }

  static async getUnreadCount(userId) {
    return await Message.getUnreadCount(userId);
  }
}

module.exports = MessageService;
