const express = require('express');
const router = express.Router();
const MessageController = require('../controllers/MessageController');
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

router.post('/', MessageController.sendMessage);
router.get('/conversations', MessageController.getConversationsList);
router.get('/conversation/:userId', MessageController.getConversation);
router.patch('/read/:senderId', MessageController.markAsRead);
router.get('/unread', MessageController.getUnreadCount);

module.exports = router;
