const express = require('express');
const router = express.Router();
const UserController = require('../controllers/UserController');
const { authMiddleware } = require('../middleware/auth');

router.get('/profile', authMiddleware, UserController.getProfile);
router.put('/profile', authMiddleware, UserController.updateProfile);
router.get('/', authMiddleware, UserController.getUsers);
router.get('/search', authMiddleware, UserController.searchUsers);
router.get('/:id', authMiddleware, UserController.getUserById);

module.exports = router;
