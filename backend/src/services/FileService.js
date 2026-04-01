const File = require('../models/File');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

class FileService {
  static async uploadFile(userId, file) {
    const ext = path.extname(file.originalname);
    const filename = `${uuidv4()}${ext}`;
    const fileId = await File.create({
      user_id: userId,
      filename,
      original_name: file.originalname,
      file_path: `/uploads/${filename}`,
      file_size: file.size,
      mime_type: file.mimetype
    });
    return await File.findById(fileId);
  }

  static async getUserFiles(userId) {
    return await File.findByUserId(userId);
  }

  static async deleteFile(fileId, userId) {
    const file = await File.findById(fileId);
    if (!file) {
      throw new Error('文件不存在');
    }
    if (file.user_id !== userId) {
      throw new Error('没有权限删除此文件');
    }

    const filePath = path.join(process.cwd(), file.file_path);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    return await File.delete(fileId, userId);
  }
}

module.exports = FileService;
