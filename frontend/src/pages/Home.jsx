import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import Card from '../components/Card';
import Button from '../components/Button';
import { Coffee, BookOpen, Users, CheckSquare, TrendingUp } from 'lucide-react';
import useAuthStore from '../stores/authStore';
import { postAPI, todoAPI } from '../services/api';

const Home = () => {
  const { user } = useAuthStore();
  const [stats, setStats] = useState({
    posts: 0,
    todos: 0,
    completedTodos: 0,
  });
  const [recentPosts, setRecentPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [postsRes, todosRes] = await Promise.all([
          postAPI.getPosts({ page: 1, limit: 5 }),
          todoAPI.getTodos({}),
        ]);
        
        const todos = todosRes.data.todos || [];
        setStats({
          posts: postsRes.data.posts?.length || 0,
          todos: todos.length,
          completedTodos: todos.filter(t => t.completed).length,
        });
        setRecentPosts(postsRes.data.posts || []);
      } catch (error) {
        console.error('获取数据失败:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return '早上好';
    if (hour < 18) return '下午好';
    return '晚上好';
  };

  const statCards = [
    { icon: BookOpen, label: '社区帖子', value: stats.posts, color: 'text-primary-600', bg: 'bg-primary-50' },
    { icon: CheckSquare, label: '待办事项', value: stats.todos, color: 'text-orange-600', bg: 'bg-orange-50' },
    { icon: CheckSquare, label: '已完成', value: stats.completedTodos, color: 'text-green-600', bg: 'bg-green-50' },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      
      <main className="flex-1 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {greeting()}, {user?.username}!
            </h1>
            <p className="text-gray-500">欢迎回到 Berennis Cafe，开始美好的一天</p>
          </div>

          <div className="grid grid-cols-3 gap-6 mb-8">
            {statCards.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <Card key={index} className="p-6">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 ${stat.bg} rounded-xl flex items-center justify-center`}>
                      <Icon className={`w-6 h-6 ${stat.color}`} />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                      <p className="text-sm text-gray-500">{stat.label}</p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          <Card className="p-6 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">快速开始</h2>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <a href="/pomodoro" className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-primary-50 to-primary-100 hover:from-primary-100 hover:to-primary-200 transition-all">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center">
                  <Coffee className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">番茄钟</p>
                  <p className="text-sm text-gray-600">专注工作，提升效率</p>
                </div>
              </a>
              <a href="/todos" className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-orange-50 to-orange-100 hover:from-orange-100 hover:to-orange-200 transition-all">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 flex items-center justify-center">
                  <CheckSquare className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">待办事项</p>
                  <p className="text-sm text-gray-600">管理任务，井井有条</p>
                </div>
              </a>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">最新帖子</h2>
              <a href="/community" className="text-primary-600 hover:underline text-sm">查看全部</a>
            </div>
            
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="animate-pulse">
                    <div className="h-20 bg-gray-100 rounded-xl"></div>
                  </div>
                ))}
              </div>
            ) : recentPosts.length > 0 ? (
              <div className="space-y-4">
                {recentPosts.map(post => (
                  <a key={post.id} href={`/community/post/${post.id}`} className="block p-4 rounded-xl hover:bg-gray-50 transition-colors">
                    <div className="flex items-start gap-4">
                      <img
                        src={post.avatar || '/uploads/default-avatar.png'}
                        alt={post.username}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900">{post.username}</p>
                        <p className="text-gray-700 truncate">{post.title}</p>
                        <p className="text-sm text-gray-500 mt-1">
                          {post.likes_count || 0} 点赞 · {post.comments_count || 0} 评论
                        </p>
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>还没有帖子， 快去发布吧</p>
              </div>
            )}
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Home;
