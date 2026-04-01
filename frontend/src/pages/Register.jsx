import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User } from 'lucide-react';
import Button from '../components/Button';
import Input from '../components/Input';
import useAuthStore from '../stores/authStore';

const Register = () => {
  const navigate = useNavigate();
  const { register, isLoading, error, clearError } = useAuthStore();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      return;
    }
    
    const success = await register(formData.username, formData.email, formData.password);
    if (success) {
      navigate('/home');
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    clearError();
  };

  return (
    <div className="min-h-screen gradient-primary flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 animate-fade-in">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold gradient-text mb-2">加入我们</h1>
          <p className="text-gray-500">创建 Berennis Cafe 账号</p>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="用户名"
            type="text"
            name="username"
            placeholder="请输入用户名"
            icon={User}
            value={formData.username}
            onChange={handleChange}
            required
          />

          <Input
            label="邮箱"
            type="email"
            name="email"
            placeholder="请输入邮箱"
            icon={Mail}
            value={formData.email}
            onChange={handleChange}
            required
          />

          <Input
            label="密码"
            type="password"
            name="password"
            placeholder="请输入密码"
            icon={Lock}
            value={formData.password}
            onChange={handleChange}
            required
          />

          <Input
            label="确认密码"
            type="password"
            name="confirmPassword"
            placeholder="请再次输入密码"
            icon={Lock}
            value={formData.confirmPassword}
            onChange={handleChange}
            error={formData.password !== formData.confirmPassword ? '两次密码不一致' : ''}
            required
          />

          <Button type="submit" className="w-full" size="lg" loading={isLoading}>
            注册
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-gray-500">
            已有账号？{' '}
            <Link to="/login" className="text-primary-600 font-medium hover:underline">
              立即登录
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
