const express = require('express');
const router = express.Router();
const PostController = require('../controllers/PostController');
const CommentController = require('../controllers/CommentController');
const { authMiddleware, optionalAuth } = require('../middleware/auth');

router.post('/', authMiddleware, PostController.createPost);
router.get('/', optionalAuth, PostController.getPosts);
router.get('/:id', optionalAuth, PostController.getPostById);
router.get('/user/:userId', optionalAuth, PostController.getUserPosts);
router.put('/:id', authMiddleware, PostController.updatePost);
router.delete('/:id', authMiddleware, PostController.deletePost);
router.post('/:id/like', authMiddleware, PostController.toggleLike);

router.get('/:postId/comments', CommentController.getPostComments);
router.post('/:postId/comments', authMiddleware, CommentController.createComment);
router.put('/comments/:commentId', authMiddleware, CommentController.updateComment);
router.delete('/comments/:commentId', authMiddleware, CommentController.deleteComment);

module.exports = router;
