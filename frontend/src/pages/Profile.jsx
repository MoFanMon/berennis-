import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import { User, Camera, FileText, Heart, MessageCircle } from 'lucide-react';
import useAuthStore from '../stores/authStore';
import { userAPI, postAPI, fileAPI } from '../services/api';

const Profile = () => {
  const { user, updateUser, logout } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [posts, setPosts] = useState([]);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({
    username: user?.username || '',
    bio: user?.bio || '',
  });
  const [stats, setStats] = useState({
    posts: 0,
    likes: 0,
    files: 0,
  });

  useEffect(() => {
    fetchUserPosts();
    fetchUserFiles();
  }, []);

  const fetchUserPosts = async () => {
    try {
      const response = await postAPI.getUserPosts(user.id, 1, 10);
      const userPosts = response.data.posts || [];
      setPosts(userPosts);
      setStats(prev => ({
        ...prev,
        posts: userPosts.length,
        likes: userPosts.reduce((sum, p) => sum + (p.likes_count || 0), 0),
      }));
    } catch (error) {
      console.error('获取帖子失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserFiles = async () => {
    try {
      const response = await fileAPI.getUserFiles();
      setFiles(response.data.files || []);
      setStats(prev => ({ ...prev, files: response.data.files?.length || 0 }));
    } catch (error) {
      console.error('获取文件失败:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await userAPI.updateProfile(formData);
      updateUser(response.data.user);
      setIsEditing(false);
    } catch (error) {
      console.error('更新失败:', error);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    try {
      const response = await fileAPI.uploadFile(formData);
      const newAvatar = response.data.file.file_path;
      await userAPI.updateProfile({ avatar: newAvatar });
      updateUser({ avatar: newAvatar });
    } catch (error) {
      console.error('上传头像失败:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteFile = async (fileId) => {
    try {
      await fileAPI.deleteFile(fileId);
      fetchUserFiles();
    } catch (error) {
      console.error('删除文件失败:', error);
    }
  };

  const handleLogout = () => {
    if (window.confirm('确定要退出登录吗？')) {
      logout();
      window.location.href = '/login';
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      
      <main className="flex-1 p-8">
        <div className="max-w-4xl mx-auto">
          <Card className="p-8 mb-8">
            <div className="flex items-start gap-8">
              <div className="relative">
                <img
                  src={user?.avatar || '/uploads/default-avatar.png'}
                  alt={user?.username}
                  className="w-32 h-32 rounded-2xl object-cover"
                />
                <label className="absolute bottom-2 right-2 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center cursor-pointer hover:bg-gray-50">
                  <Camera className="w-5 h-5 text-gray-600" />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarChange}
                    disabled={uploading}
                  />
                </label>
              </div>

              <div className="flex-1">
                {isEditing ? (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                      label="用户名"
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    />
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">个人简介</label>
                      <textarea
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all resize-none"
                        rows={3}
                        placeholder="介绍一下自己..."
                        value={formData.bio}
                        onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                      />
                    </div>
                    <div className="flex gap-3">
                      <Button type="submit">保存</Button>
                      <Button variant="secondary" type="button" onClick={() => setIsEditing(false)}>取消</Button>
                    </div>
                  </form>
                ) : (
                  <>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">{user?.username}</h1>
                    <p className="text-gray-500 mb-4">{user?.email}</p>
                    <p className="text-gray-600 mb-4">{user?.bio || '还没有个人简介'}</p>
                    <div className="flex items-center gap-6 text-sm text-gray-500 mb-4">
                      <span className="flex items-center gap-1">
                        <FileText className="w-4 h-4" />
                        {stats.posts} 帖子
                      </span>
                      <span className="flex items-center gap-1">
                        <Heart className="w-4 h-4" />
                        {stats.likes} 点赞
                      </span>
                      <span className="flex items-center gap-1">
                        <User className="w-4 h-4" />
                        {stats.files} 文件
                      </span>
                    </div>
                    <Button variant="outline" onClick={() => setIsEditing(true)}>
                      编辑资料
                    </Button>
                  </>
                )}
              </div>
            </div>
          </Card>

          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">我的帖子</h2>
            {loading ? (
              <div className="grid grid-cols-3 gap-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="animate-pulse">
                    <div className="h-32 bg-white rounded-xl"></div>
                  </div>
                ))}
              </div>
            ) : posts.length > 0 ? (
              <div className="grid grid-cols-3 gap-4">
                {posts.map(post => (
                  <a key={post.id} href={`/community/post/${post.id}`} className="block">
                    <Card className="p-4 h-full">
                      <h3 className="font-medium text-gray-900 mb-2 truncate">{post.title}</h3>
                      <p className="text-sm text-gray-500 line-clamp-2 mb-2">{post.content}</p>
                      <div className="flex items-center gap-4 text-xs text-gray-400">
                        <span className="flex items-center gap-1">
                          <Heart className="w-3 h-3" />
                          {post.likes_count || 0}
                        </span>
                        <span className="flex items-center gap-1">
                          <MessageCircle className="w-3 h-3" />
                          {post.comments_count || 0}
                        </span>
                      </div>
                    </Card>
                  </a>
                ))}
              </div>
            ) : (
              <Card className="p-8 text-center">
                <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p className="text-gray-500">还没有发布帖子</p>
              </Card>
            )}
          </div>

          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">我的文件</h2>
            {files.length > 0 ? (
              <div className="grid grid-cols-4 gap-4">
                {files.map(file => (
                  <Card key={file.id} className="p-4 relative group">
                    {file.mime_type?.startsWith('image/') ? (
                      <img
                        src={file.file_path}
                        alt={file.original_name}
                        className="w-full h-24 object-cover rounded-lg mb-2"
                      />
                    ) : (
                      <div className="w-full h-24 bg-gray-100 rounded-lg mb-2 flex items-center justify-center">
                        <FileText className="w-8 h-8 text-gray-400" />
                      </div>
                    )}
                    <p className="text-sm text-gray-600 truncate">{file.original_name}</p>
                    <p className="text-xs text-gray-400">{(file.file_size / 1024).toFixed(1)} KB</p>
                    <button
                      onClick={() => handleDeleteFile(file.id)}
                      className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-8 text-center">
                <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p className="text-gray-500">还没有上传文件</p>
              </Card>
            )}
          </div>

          <Card className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">账户设置</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <div>
                  <p className="font-medium text-gray-900">邮箱</p>
                  <p className="text-sm text-gray-500">{user?.email}</p>
                </div>
              </div>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <div>
                  <p className="font-medium text-gray-900">注册时间</p>
                  <p className="text-sm text-gray-500">
                    {user?.created_at ? new Date(user.created_at).toLocaleDateString('zh-CN') : '-'}
                  </p>
                </div>
              </div>
              <Button variant="danger" onClick={handleLogout} className="w-full">
                退出登录
              </Button>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Profile;
