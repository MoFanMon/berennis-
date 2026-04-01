const FileService = require('../services/FileService');

class FileController {
  static async uploadFile(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ error: '请选择要上传的文件' });
      }

      const file = await FileService.uploadFile(req.user.id, req.file);
      res.status(201).json({ file });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async getUserFiles(req, res) {
    try {
      const files = await FileService.getUserFiles(req.user.id);
      res.json({ files });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async deleteFile(req, res) {
    try {
      await FileService.deleteFile(req.params.id, req.user.id);
      res.json({ message: '文件已删除' });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
}

module.exports = FileController;
