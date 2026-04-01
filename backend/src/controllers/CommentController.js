const CommentService = require('../services/CommentService');

class CommentController {
  static async createComment(req, res) {
    try {
      const { content } = req.body;
      const { postId } = req.params;
      
      if (!content) {
        return res.status(400).json({ error: '评论内容不能为空' });
      }

      const comment = await CommentService.createComment(req.user.id, postId, content);
      res.status(201).json({ comment });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async getPostComments(req, res) {
    try {
      const { postId } = req.params;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 50;
      const comments = await CommentService.getPostComments(postId, page, limit);
      res.json({ comments });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async updateComment(req, res) {
    try {
      const { commentId } = req.params;
      const { content } = req.body;
      
      if (!content) {
        return res.status(400).json({ error: '评论内容不能为空' });
      }

      const comment = await CommentService.updateComment(commentId, req.user.id, content);
      res.json({ comment });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async deleteComment(req, res) {
    try {
      await CommentService.deleteComment(req.params.commentId, req.user.id);
      res.json({ message: '评论已删除' });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
}

module.exports = CommentController;
