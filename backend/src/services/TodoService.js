const Todo = require('../models/Todo');

class TodoService {
  static async createTodo(userId, todoData) {
    const todoId = await Todo.create({ user_id: userId, ...todoData });
    return await Todo.findById(todoId);
  }

  static async getTodos(userId, filters = {}) {
    return await Todo.findByUserId(userId, filters);
  }

  static async getTodoById(todoId, userId) {
    const todo = await Todo.findById(todoId);
    if (!todo) {
      throw new Error('待办事项不存在');
    }
    if (todo.user_id !== userId) {
      throw new Error('没有权限查看此待办事项');
    }
    return todo;
  }

  static async updateTodo(todoId, userId, updateData) {
    const todo = await Todo.findById(todoId);
    if (!todo) {
      throw new Error('待办事项不存在');
    }
    if (todo.user_id !== userId) {
      throw new Error('没有权限修改此待办事项');
    }

    await Todo.update(todoId, updateData);
    return await Todo.findById(todoId);
  }

  static async toggleTodo(todoId, userId) {
    const todo = await Todo.findById(todoId);
    if (!todo) {
      throw new Error('待办事项不存在');
    }
    if (todo.user_id !== userId) {
      throw new Error('没有权限修改此待办事项');
    }

    await Todo.toggleComplete(todoId);
    return await Todo.findById(todoId);
  }

  static async deleteTodo(todoId, userId) {
    const todo = await Todo.findById(todoId);
    if (!todo) {
      throw new Error('待办事项不存在');
    }
    if (todo.user_id !== userId) {
      throw new Error('没有权限删除此待办事项');
    }

    return await Todo.delete(todoId);
  }
}

module.exports = TodoService;
