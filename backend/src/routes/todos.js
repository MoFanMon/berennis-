const express = require('express');
const router = express.Router();
const TodoController = require('../controllers/TodoController');
const { authMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

router.post('/', TodoController.createTodo);
router.get('/', TodoController.getTodos);
router.get('/:id', TodoController.getTodoById);
router.put('/:id', TodoController.updateTodo);
router.patch('/:id/toggle', TodoController.toggleTodo);
router.delete('/:id', TodoController.deleteTodo);

module.exports = router;
