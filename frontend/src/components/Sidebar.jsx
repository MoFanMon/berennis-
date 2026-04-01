import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, BookOpen, CheckSquare, Users, MessageCircle, User, Coffee } from 'lucide-react';
import useAuthStore from '../stores/authStore';
import useChatStore from '../stores/chatStore';

const Sidebar = () => {
  const location = useLocation();
  const { user } = useAuthStore();
  const { unreadCount } = useChatStore();

  const navItems = [
    { path: '/home', icon: Home, label: '首页' },
    { path: '/pomodoro', icon: Coffee, label: '番茄钟' },
    { path: '/todos', icon: CheckSquare, label: '待办事项' },
    { path: '/community', icon: Users, label: '社区' },
    { path: '/chat', icon: MessageCircle, label: '私信', badge: unreadCount },
    { path: '/profile', icon: User, label: '个人主页' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="w-64 h-screen bg-white border-r border-gray-200 flex flex-col">
      <div className="p-6 border-b border-gray-100">
        <Link to="/home" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
            <Coffee className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold gradient-text">Berennis</h1>
            <p className="text-xs text-gray-500">Cafe</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                    isActive(item.path)
                      ? 'bg-primary-50 text-primary-600'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-primary-600'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                  {item.badge > 0 && (
                    <span className="ml-auto bg-primary-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-4 border-t border-gray-100">
        <Link
          to="/profile"
          className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-50 transition-all"
        >
          <img
            src={user?.avatar || '/uploads/default-avatar.png'}
            alt={user?.username}
            className="w-10 h-10 rounded-full object-cover border-2 border-primary-200"
          />
          <div className="flex-1 min-w-0">
            <p className="font-medium text-gray-900 truncate">{user?.username}</p>
            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default Sidebar;
