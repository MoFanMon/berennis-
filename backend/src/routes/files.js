const express = require('express');
const router = express.Router();
const FileController = require('../controllers/FileController');
const { authMiddleware } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(authMiddleware);

router.post('/upload', upload.single('file'), FileController.uploadFile);
router.get('/', FileController.getUserFiles);
router.delete('/:id', FileController.deleteFile);

module.exports = router;
