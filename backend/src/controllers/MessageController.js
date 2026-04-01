const MessageService = require('../services/MessageService');

class MessageController {
  static async sendMessage(req, res) {
    try {
      const { receiver_id, content } = req.body;
      
      if (!receiver_id || !content) {
        return res.status(400).json({ error: '接收者和内容不能为空' });
      }

      if (receiver_id === req.user.id) {
        return res.status(400).json({ error: '不能给自己发送消息' });
      }

      const message = await MessageService.sendMessage(req.user.id, receiver_id, content);
      res.status(201).json({ message });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async getConversation(req, res) {
    try {
      const { userId } = req.params;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 50;
      
      const messages = await MessageService.getConversation(req.user.id, userId, page, limit);
      res.json({ messages });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getConversationsList(req, res) {
    try {
      const conversations = await MessageService.getConversationsList(req.user.id);
      res.json({ conversations });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async markAsRead(req, res) {
    try {
      const { senderId } = req.params;
      await MessageService.markAsRead(senderId, req.user.id);
      res.json({ message: '消息已标记为已读' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getUnreadCount(req, res) {
    try {
      const count = await MessageService.getUnreadCount(req.user.id);
      res.json({ unreadCount: count });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = MessageController;
