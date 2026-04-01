const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const config = require('../config');

class AuthService {
  static async register(userData) {
    const { username, email, password } = userData;
    
    const existingEmail = await User.findByEmail(email);
    if (existingEmail) {
      throw new Error('邮箱已被注册');
    }

    const existingUsername = await User.findByUsername(username);
    if (existingUsername) {
      throw new Error('用户名已被占用');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = await User.create({ username, email, password: hashedPassword });
    
    const user = await User.findById(userId);
    const token = this.generateToken(user);
    
    return { user, token };
  }

  static async login(email, password) {
    const user = await User.findByEmail(email);
    if (!user) {
      throw new Error('邮箱或密码错误');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new Error('邮箱或密码错误');
    }

    const token = this.generateToken(user);
    const userData = await User.findById(user.id);
    
    return { user: userData, token };
  }

  static generateToken(user) {
    return jwt.sign(
      { id: user.id, email: user.email },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    );
  }

  static verifyToken(token) {
    return jwt.verify(token, config.jwt.secret);
  }
}

module.exports = AuthService;
