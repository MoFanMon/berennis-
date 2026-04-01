import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import Card from '../components/Card';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Input from '../components/Input';
import { Heart, MessageCircle, Send, MoreHorizontal, Image } from 'lucide-react';
import { postAPI, userAPI } from '../services/api';
import useAuthStore from '../stores/authStore';

const Community = () => {
  const { user } = useAuthStore();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [users, setUsers] = useState([]);
  
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    image: '',
  });

  const fetchPosts = async () => {
    try {
      const response = await postAPI.getPosts({ page: 1, limit: 20 });
      setPosts(response.data.posts || []);
    } catch (error) {
      console.error('获取帖子失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    if (searchKeyword.length < 2) {
      setUsers([]);
      return;
    }
    try {
      const response = await userAPI.searchUsers(searchKeyword);
      setUsers(response.data.users || []);
    } catch (error) {
      console.error('搜索用户失败:', error);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  useEffect(() => {
    if (searchKeyword) {
      fetchUsers();
    } else {
      setUsers([]);
    }
  }, [searchKeyword]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await postAPI.createPost(formData);
      fetchPosts();
      setShowModal(false);
      setFormData({ title: '', content: '', image: '' });
    } catch (error) {
      console.error('发布失败:', error);
    }
  };

  const handleLike = async (postId) => {
    try {
      await postAPI.toggleLike(postId);
      fetchPosts();
    } catch (error) {
      console.error('点赞失败:', error);
    }
  };

  const handleViewPost = async (post) => {
    setSelectedPost(post);
    try {
      const response = await postAPI.getComments(post.id);
      setComments(response.data.comments || []);
    } catch (error) {
      console.error('获取评论失败:', error);
    }
  };

  const handleComment = async () => {
    if (!newComment.trim() || !selectedPost) return;
    
    try {
      await postAPI.createComment(selectedPost.id, { content: newComment });
      const response = await postAPI.getComments(selectedPost.id);
      setComments(response.data.comments || []);
      setNewComment('');
      fetchPosts();
    } catch (error) {
      console.error('评论失败:', error);
    }
  };

  const formatDate = (date) => {
    const d = new Date(date);
    const now = new Date();
    const diff = now - d;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes} 分钟前`;
    if (hours < 24) return `${hours} 小时前`;
    if (days < 7) return `${days} 天前`;
    return d.toLocaleDateString('zh-CN');
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      
      <main className="flex-1 p-8">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">社区</h1>
              <p className="text-gray-500 mt-1">分享想法，交流心得</p>
            </div>
            <Button onClick={() => setShowModal(true)}>
              <Send className="w-5 h-5" />
              发布帖子
            </Button>
          </div>

          <div className="mb-6">
            <Input
              placeholder="搜索用户..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
            {users.length > 0 && (
              <Card className="mt-2 p-2 absolute z-10 w-96">
                {users.map(u => (
                  <a
                    key={u.id}
                    href={`/profile/${u.id}`}
                    className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg"
                  >
                    <img
                      src={u.avatar || '/uploads/default-avatar.png'}
                      alt={u.username}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <span className="font-medium">{u.username}</span>
                  </a>
                ))}
              </Card>
            )}
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="animate-pulse">
                  <div className="h-48 bg-white rounded-2xl"></div>
                </div>
              ))}
            </div>
          ) : posts.length > 0 ? (
            <div className="space-y-4">
              {posts.map(post => (
                <Card key={post.id} className="p-6 hover:shadow-lg transition-shadow cursor-pointer" onClick={() => handleViewPost(post)}>
                  <div className="flex items-start gap-4">
                    <img
                      src={post.avatar || '/uploads/default-avatar.png'}
                      alt={post.username}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-gray-900">{post.username}</span>
                        <span className="text-sm text-gray-400">{formatDate(post.created_at)}</span>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{post.title}</h3>
                      <p className="text-gray-600 mb-4 line-clamp-3">{post.content}</p>
                      {post.image && (
                        <img
                          src={post.image}
                          alt=""
                          className="w-full max-h-64 object-cover rounded-xl mb-4"
                        />
                      )}
                      <div className="flex items-center gap-6">
                        <button
                          onClick={(e) => { e.stopPropagation(); handleLike(post.id); }}
                          className={`flex items-center gap-2 transition-colors ${
                            post.is_liked ? 'text-red-500' : 'text-gray-400 hover:text-red-500'
                          }`}
                        >
                          <Heart className={`w-5 h-5 ${post.is_liked ? 'fill-current' : ''}`} />
                          <span>{post.likes_count || 0}</span>
                        </button>
                        <button className="flex items-center gap-2 text-gray-400 hover:text-primary-600">
                          <MessageCircle className="w-5 h-5" />
                          <span>{post.comments_count || 0}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-12 text-center">
              <Send className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-500">还没有帖子，快来发布第一条吧</p>
              <Button className="mt-4" onClick={() => setShowModal(true)}>
                发布帖子
              </Button>
            </Card>
          )}
        </div>
      </main>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="发布帖子"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="标题"
            placeholder="给你的帖子起个标题"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">内容</label>
            <textarea
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all resize-none"
              rows={5}
              placeholder="分享你的想法..."
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              required
            />
          </div>

          <Input
            label="图片链接（可选）"
            placeholder="https://..."
            value={formData.image}
            onChange={(e) => setFormData({ ...formData, image: e.target.value })}
          />

          <div className="flex gap-3 mt-6">
            <Button variant="secondary" type="button" onClick={() => setShowModal(false)} className="flex-1">
              取消
            </Button>
            <Button type="submit" className="flex-1">
              发布
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={!!selectedPost}
        onClose={() => setSelectedPost(null)}
        title="帖子详情"
      >
        {selectedPost && (
          <div>
            <div className="flex items-start gap-4 mb-6">
              <img
                src={selectedPost.avatar || '/uploads/default-avatar.png'}
                alt={selectedPost.username}
                className="w-12 h-12 rounded-full object-cover"
              />
              <div>
                <p className="font-medium text-gray-900">{selectedPost.username}</p>
                <p className="text-sm text-gray-400">{formatDate(selectedPost.created_at)}</p>
              </div>
            </div>
            
            <h3 className="text-xl font-semibold text-gray-900 mb-3">{selectedPost.title}</h3>
            <p className="text-gray-600 mb-6">{selectedPost.content}</p>
            
            {selectedPost.image && (
              <img
                src={selectedPost.image}
                alt=""
                className="w-full max-h-64 object-cover rounded-xl mb-6"
              />
            )}

            <div className="border-t border-gray-100 pt-4">
              <h4 className="font-medium text-gray-900 mb-4">评论 ({comments.length})</h4>
              
              <div className="space-y-4 max-h-64 overflow-y-auto mb-4">
                {comments.map(comment => (
                  <div key={comment.id} className="flex items-start gap-3">
                    <img
                      src={comment.avatar || '/uploads/default-avatar.png'}
                      alt={comment.username}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm text-gray-900">{comment.username}</span>
                        <span className="text-xs text-gray-400">{formatDate(comment.created_at)}</span>
                      </div>
                      <p className="text-sm text-gray-600">{comment.content}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="text"
                  placeholder="写评论..."
                  className="flex-1 px-4 py-2 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none text-sm"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleComment()}
                />
                <Button size="sm" onClick={handleComment}>
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Community;
