const UserService = require('../services/UserService');

class UserController {
  static async getProfile(req, res) {
    try {
      const user = await UserService.getProfile(req.user.id);
      res.json({ user });
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  }

  static async updateProfile(req, res) {
    try {
      const user = await UserService.updateProfile(req.user.id, req.body);
      res.json({ user });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async getUsers(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const users = await UserService.getUsers(page, limit);
      res.json({ users });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async searchUsers(req, res) {
    try {
      const { keyword } = req.query;
      if (!keyword) {
        return res.status(400).json({ error: '请提供搜索关键词' });
      }
      const users = await UserService.searchUsers(keyword);
      res.json({ users });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getUserById(req, res) {
    try {
      const user = await UserService.getUserById(req.params.id);
      res.json({ user });
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  }
}

module.exports = UserController;
