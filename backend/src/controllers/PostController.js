const PostService = require('../services/PostService');

class PostController {
  static async createPost(req, res) {
    try {
      const { title, content, image } = req.body;
      
      if (!title || !content) {
        return res.status(400).json({ error: '标题和内容不能为空' });
      }

      const post = await PostService.createPost(req.user.id, { title, content, image });
      res.status(201).json({ post });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async getPosts(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const posts = await PostService.getPosts(page, limit, req.user?.id);
      res.json({ posts });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getPostById(req, res) {
    try {
      const post = await PostService.getPostById(req.params.id, req.user?.id);
      res.json({ post });
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  }

  static async getUserPosts(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const posts = await PostService.getUserPosts(req.params.userId, page, limit, req.user?.id);
      res.json({ posts });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async updatePost(req, res) {
    try {
      const post = await PostService.updatePost(req.params.id, req.user.id, req.body);
      res.json({ post });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async deletePost(req, res) {
    try {
      await PostService.deletePost(req.params.id, req.user.id);
      res.json({ message: '帖子已删除' });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async toggleLike(req, res) {
    try {
      const isLiked = await PostService.toggleLike(req.params.id, req.user.id);
      res.json({ isLiked });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
}

module.exports = PostController;
