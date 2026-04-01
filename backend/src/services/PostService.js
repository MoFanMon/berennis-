const Post = require('../models/Post');
const User = require('../models/User');

class PostService {
  static async createPost(userId, postData) {
    const postId = await Post.create({ user_id: userId, ...postData });
    return await Post.findById(postId);
  }

  static async getPostById(postId, currentUserId = null) {
    const post = await Post.findById(postId);
    if (!post) {
      throw new Error('帖子不存在');
    }
    
    if (currentUserId) {
      post.is_liked = await Post.checkLiked(postId, currentUserId);
    }
    
    return post;
  }

  static async getPosts(page = 1, limit = 10, currentUserId = null) {
    const posts = await Post.findAll(page, limit);
    
    if (currentUserId) {
      for (const post of posts) {
        post.is_liked = await Post.checkLiked(post.id, currentUserId);
      }
    }
    
    return posts;
  }

  static async getUserPosts(userId, page = 1, limit = 10, currentUserId = null) {
    const posts = await Post.findByUserId(userId, page, limit);
    
    if (currentUserId) {
      for (const post of posts) {
        post.is_liked = await Post.checkLiked(post.id, currentUserId);
      }
    }
    
    return posts;
  }

  static async updatePost(postId, userId, updateData) {
    const post = await Post.findById(postId);
    if (!post) {
      throw new Error('帖子不存在');
    }
    
    if (post.user_id !== userId) {
      throw new Error('没有权限修改此帖子');
    }

    await Post.update(postId, updateData);
    return await Post.findById(postId);
  }

  static async deletePost(postId, userId) {
    const post = await Post.findById(postId);
    if (!post) {
      throw new Error('帖子不存在');
    }
    
    if (post.user_id !== userId) {
      throw new Error('没有权限删除此帖子');
    }

    return await Post.delete(postId);
  }

  static async toggleLike(postId, userId) {
    const post = await Post.findById(postId);
    if (!post) {
      throw new Error('帖子不存在');
    }

    return await Post.like(postId, userId);
  }
}

module.exports = PostService;
