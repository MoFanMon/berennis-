const User = require('../models/User');

class UserService {
  static async getProfile(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('用户不存在');
    }
    return user;
  }

  static async updateProfile(userId, updateData) {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('用户不存在');
    }

    await User.update(userId, updateData);
    return await User.findById(userId);
  }

  static async getUsers(page = 1, limit = 20) {
    return await User.getAll(page, limit);
  }

  static async searchUsers(keyword) {
    return await User.search(keyword);
  }

  static async getUserById(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('用户不存在');
    }
    return user;
  }
}

module.exports = UserService;
