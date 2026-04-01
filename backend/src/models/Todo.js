const { query } = require('../config/database');

class Todo {
  static async create(todoData) {
    const { user_id, title, description, priority, due_date } = todoData;
    const sql = 'INSERT INTO todos (user_id, title, description, priority, due_date) VALUES (?, ?, ?, ?, ?)';
    const result = await query(sql, [user_id, title, description, priority, due_date]);
    return result.insertId;
  }

  static async findById(id) {
    const sql = 'SELECT * FROM todos WHERE id = ?';
    const results = await query(sql, [id]);
    return results[0] || null;
  }

  static async findByUserId(userId, filters = {}) {
    let sql = 'SELECT * FROM todos WHERE user_id = ?';
    const params = [userId];
    
    if (filters.completed !== undefined) {
      sql += ' AND completed = ?';
      params.push(filters.completed);
    }
    
    if (filters.priority) {
      sql += ' AND priority = ?';
      params.push(filters.priority);
    }
    
    sql += ' ORDER BY created_at DESC';
    
    return await query(sql, params);
  }

  static async update(id, updateData) {
    const fields = [];
    const values = [];
    
    for (const [key, value] of Object.entries(updateData)) {
      if (value !== undefined) {
        fields.push(`${key} = ?`);
        values.push(value);
      }
    }
    
    if (fields.length === 0) return false;
    
    values.push(id);
    const sql = `UPDATE todos SET ${fields.join(', ')} WHERE id = ?`;
    const result = await query(sql, values);
    return result.affectedRows > 0;
  }

  static async toggleComplete(id) {
    const sql = 'UPDATE todos SET completed = NOT completed WHERE id = ?';
    const result = await query(sql, [id]);
    return result.affectedRows > 0;
  }

  static async delete(id) {
    const sql = 'DELETE FROM todos WHERE id = ?';
    const result = await query(sql, [id]);
    return result.affectedRows > 0;
  }
}

module.exports = Todo;
