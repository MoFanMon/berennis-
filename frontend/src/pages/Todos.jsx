import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Card from '../components/Card';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Input from '../components/Input';
import { CheckSquare, Plus, Trash2, Edit2, Calendar } from 'lucide-react';
import { todoAPI } from '../services/api';

const Todos = () => {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTodo, setEditingTodo] = useState(null);
  const [filter, setFilter] = useState('all');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    due_date: '',
  });

  const fetchTodos = async () => {
    try {
      const response = await todoAPI.getTodos({});
      setTodos(response.data.todos || []);
    } catch (error) {
      console.error('获取待办失败:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTodo) {
        await todoAPI.updateTodo(editingTodo.id, formData);
      } else {
        await todoAPI.createTodo(formData);
      }
      fetchTodos();
      setShowModal(false);
      resetForm();
    } catch (error) {
      console.error('保存失败:', error);
    }
  };

  const handleToggle = async (todo) => {
    try {
      await todoAPI.toggleTodo(todo.id);
      fetchTodos();
    } catch (error) {
      console.error('切换失败:', error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await todoAPI.deleteTodo(id);
      fetchTodos();
    } catch (error) {
      console.error('删除失败:', error);
    }
  };

  const handleEdit = (todo) => {
    setEditingTodo(todo);
    setFormData({
      title: todo.title,
      description: todo.description || '',
      priority: todo.priority || 'medium',
      due_date: todo.due_date || '',
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setEditingTodo(null);
    setFormData({
      title: '',
      description: '',
      priority: 'medium',
      due_date: '',
    });
  };

  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  const stats = {
    total: todos.length,
    completed: todos.filter(t => t.completed).length,
    active: todos.filter(t => !t.completed).length,
  };

  const priorityColors = {
    low: 'bg-gray-100 text-gray-600',
    medium: 'bg-yellow-100 text-yellow-700',
    high: 'bg-red-100 text-red-600',
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      
      <main className="flex-1 p-8">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">待办事项</h1>
              <p className="text-gray-500 mt-1">管理你的任务，提高效率</p>
            </div>
            <Button onClick={() => { resetForm(); setShowModal(true); }}>
              <Plus className="w-5 h-5" />
              添加待办
            </Button>
          </div>

          <Card className="p-6 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex gap-4">
                {['all', 'active', 'completed'].map(f => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      filter === f
                        ? 'bg-primary-500 text-white'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {f === 'all' ? '全部' : f === 'active' ? '进行中' : '已完成'}
                  </button>
                ))}
              </div>
              <div className="flex gap-6 text-sm">
                <span className="text-gray-500">总共 <span className="font-medium text-gray-900">{stats.total}</span></span>
                <span className="text-green-600">已完成 <span className="font-medium">{stats.completed}</span></span>
                <span className="text-orange-600">进行中 <span className="font-medium">{stats.active}</span></span>
              </div>
            </div>
          </Card>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="animate-pulse">
                  <div className="h-20 bg-white rounded-2xl"></div>
                </div>
              ))}
            </div>
          ) : filteredTodos.length > 0 ? (
            <div className="space-y-4">
              {filteredTodos.map(todo => (
                <Card key={todo.id} className={`p-4 transition-all ${todo.completed ? 'opacity-60' : ''}`}>
                  <div className="flex items-start gap-4">
                    <button
                      onClick={() => handleToggle(todo)}
                      className={`mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                        todo.completed
                          ? 'bg-primary-500 border-primary-500 text-white'
                          : 'border-gray-300 hover:border-primary-500'
                      }`}
                    >
                      {todo.completed && <CheckSquare className="w-4 h-4" />}
                    </button>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className={`font-medium ${todo.completed ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                          {todo.title}
                        </h3>
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${priorityColors[todo.priority]}`}>
                          {todo.priority === 'low' ? '低' : todo.priority === 'medium' ? '中' : '高'}
                        </span>
                      </div>
                      {todo.description && (
                        <p className={`text-sm ${todo.completed ? 'text-gray-300' : 'text-gray-500'}`}>
                          {todo.description}
                        </p>
                      )}
                      {todo.due_date && (
                        <div className="flex items-center gap-1 mt-2 text-xs text-gray-400">
                          <Calendar className="w-3 h-3" />
                          {todo.due_date}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEdit(todo)}
                        className="p-2 text-gray-400 hover:text-primary-600 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(todo.id)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-12 text-center">
              <CheckSquare className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-500">暂无待办事项</p>
              <Button className="mt-4" onClick={() => setShowModal(true)}>
                <Plus className="w-4 h-4" />
                添加第一个待办
              </Button>
            </Card>
          )}
        </div>
      </main>

      <Modal
        isOpen={showModal}
        onClose={() => { setShowModal(false); resetForm(); }}
        title={editingTodo ? '编辑待办' : '添加待办'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="标题"
            placeholder="请输入待办事项"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">描述</label>
            <textarea
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all resize-none"
              rows={3}
              placeholder="添加描述（可选）"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">优先级</label>
            <div className="flex gap-2">
              {[
                { value: 'low', label: '低', color: 'gray' },
                { value: 'medium', label: '中', color: 'yellow' },
                { value: 'high', label: '高', color: 'red' },
              ].map(p => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, priority: p.value })}
                  className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
                    formData.priority === p.value
                      ? `bg-${p.color}-500 text-white`
                      : `bg-${p.color}-50 text-${p.color}-700 hover:bg-${p.color}-100`
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <Input
            label="截止日期"
            type="date"
            value={formData.due_date}
            onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
          />

          <div className="flex gap-3 mt-6">
            <Button variant="secondary" type="button" onClick={() => { setShowModal(false); resetForm(); }} className="flex-1">
              取消
            </Button>
            <Button type="submit" className="flex-1">
              {editingTodo ? '保存' : '添加'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Todos;
