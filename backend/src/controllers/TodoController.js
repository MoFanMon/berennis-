const TodoService = require('../services/TodoService');

class TodoController {
  static async createTodo(req, res) {
    try {
      const { title, description, priority, due_date } = req.body;
      
      if (!title) {
        return res.status(400).json({ error: '待办事项标题不能为空' });
      }

      const todo = await TodoService.createTodo(req.user.id, { title, description, priority, due_date });
      res.status(201).json({ todo });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async getTodos(req, res) {
    try {
      const filters = {};
      
      if (req.query.completed !== undefined) {
        filters.completed = req.query.completed === 'true';
      }
      
      if (req.query.priority) {
        filters.priority = req.query.priority;
      }

      const todos = await TodoService.getTodos(req.user.id, filters);
      res.json({ todos });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getTodoById(req, res) {
    try {
      const todo = await TodoService.getTodoById(req.params.id, req.user.id);
      res.json({ todo });
    } catch (error) {
      res.status(404).json({ error: error.message });
    }
  }

  static async updateTodo(req, res) {
    try {
      const todo = await TodoService.updateTodo(req.params.id, req.user.id, req.body);
      res.json({ todo });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async toggleTodo(req, res) {
    try {
      const todo = await TodoService.toggleTodo(req.params.id, req.user.id);
      res.json({ todo });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  static async deleteTodo(req, res) {
    try {
      await TodoService.deleteTodo(req.params.id, req.user.id);
      res.json({ message: '待办事项已删除' });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
}

module.exports = TodoController;
