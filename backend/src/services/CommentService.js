const Comment = require('../models/Comment');
const Post = require('../models/Post');

class CommentService {
  static async createComment(userId, postId, content) {
    const post = await Post.findById(postId);
    if (!post) {
      throw new Error('帖子不存在');
    }

    const commentId = await Comment.create({ post_id: postId, user_id: userId, content });
    return await Comment.findById(commentId);
  }

  static async getPostComments(postId, page = 1, limit = 50) {
    return await Comment.findByPostId(postId, page, limit);
  }

  static async updateComment(commentId, userId, content) {
    const comment = await Comment.findById(commentId);
    if (!comment) {
      throw new Error('评论不存在');
    }
    
    if (comment.user_id !== userId) {
      throw new Error('没有权限修改此评论');
    }

    await Comment.update(commentId, content);
    return await Comment.findById(commentId);
  }

  static async deleteComment(commentId, userId) {
    const comment = await Comment.findById(commentId);
    if (!comment) {
      throw new Error('评论不存在');
    }
    
    if (comment.user_id !== userId) {
      throw new Error('没有权限删除此评论');
    }

    return await Comment.delete(commentId);
  }
}

module.exports = CommentService;
