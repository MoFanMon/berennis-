import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getCurrentUser: () => api.get('/auth/me'),
};

export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  getUsers: (params) => api.get('/users/', { params }),
  searchUsers: (keyword) => api.get('/users/search', { params: { keyword } }),
  getUserById: (id) => api.get(`/users/${id}`),
};

export const postAPI = {
  createPost: (data) => api.post('/posts', data),
  getPosts: (params) => api.get('/posts', { params }),
  getPostById: (id) => api.get(`/posts/${id}`),
  getUserPosts: (userId, params) => api.get(`/posts/user/${userId}`, { params }),
  updatePost: (id, data) => api.put(`/posts/${id}`, data),
  deletePost: (id) => api.delete(`/posts/${id}`),
  toggleLike: (id) => api.post(`/posts/${id}/like`),
  getComments: (postId, params) => api.get(`/posts/${postId}/comments`, { params }),
  createComment: (postId, data) => api.post(`/posts/${postId}/comments`, data),
  updateComment: (commentId, data) => api.put(`/posts/comments/${commentId}`, data),
  deleteComment: (commentId) => api.delete(`/posts/comments/${commentId}`),
};

export const todoAPI = {
  createTodo: (data) => api.post('/todos', data),
  getTodos: (params) => api.get('/todos', { params }),
  getTodoById: (id) => api.get(`/todos/${id}`),
  updateTodo: (id, data) => api.put(`/todos/${id}`, data),
  toggleTodo: (id) => api.patch(`/todos/${id}/toggle`),
  deleteTodo: (id) => api.delete(`/todos/${id}`),
};

export const messageAPI = {
  sendMessage: (data) => api.post('/messages', data),
  getConversations: () => api.get('/messages/conversations'),
  getConversation: (userId, params) => api.get(`/messages/conversation/${userId}`, { params }),
  markAsRead: (senderId) => api.patch(`/messages/read/${senderId}`),
  getUnreadCount: () => api.get('/messages/unread'),
};

export const fileAPI = {
  uploadFile: (formData) => api.post('/files/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getUserFiles: () => api.get('/files'),
  deleteFile: (id) => api.delete(`/files/${id}`),
};

export default api;
