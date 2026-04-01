import React, { useState, useEffect, useRef } from 'react';
import Sidebar from '../components/Sidebar';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import { Send, Search, User as UserIcon } from 'lucide-react';
import { messageAPI, userAPI } from '../services/api';
import useAuthStore from '../stores/authStore';
import useChatStore from '../stores/chatStore';
import socketService from '../services/socket';

const Chat = () => {
  const { user } = useAuthStore();
  const { 
    conversations, setConversations, 
    currentConversation, setCurrentConversation,
    messages, setMessages, addMessage, clearMessages,
    typingUsers, setTyping,
    initializeSocketListeners
  } = useChatStore();
  
  const [searchKeyword, setSearchKeyword] = useState('');
  const [users, setUsers] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [showUserSearch, setShowUserSearch] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    initializeSocketListeners();
    fetchConversations();
    return () => {
      clearMessages();
    };
  }, []);

  useEffect(() => {
    if (currentConversation) {
      fetchMessages(currentConversation);
    }
  }, [currentConversation]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    socketService.onMessage((message) => {
      addMessage(message);
      if (currentConversation && message.sender_id === currentConversation) {
        socketService.markAsRead(message.sender_id);
      }
    });
  }, [currentConversation, addMessage]);

  const fetchConversations = async () => {
    try {
      const response = await messageAPI.getConversations();
      const uniqueConversations = getUniqueConversations(response.data.conversations);
      setConversations(uniqueConversations);
    } catch (error) {
      console.error('获取会话列表失败:', error);
    }
  };

  const getUniqueConversations = (convs) => {
    const seen = new Map();
    convs.forEach(conv => {
      const otherId = conv.sender_id === user.id ? conv.receiver_id : conv.sender_id;
      const otherUser = conv.sender_id === user.id 
        ? { id: conv.receiver_id, username: conv.receiver_username, avatar: conv.receiver_avatar }
        : { id: conv.sender_id, username: conv.sender_username, avatar: conv.sender_avatar };
      
      if (!seen.has(otherId)) {
        seen.set(otherId, { ...conv, otherUser, lastMessage: conv.content });
      }
    });
    return Array.from(seen.values());
  };

  const fetchMessages = async (otherUserId) => {
    try {
      const response = await messageAPI.getConversation(otherUserId);
      setMessages(response.data.messages);
      socketService.markAsRead(otherUserId);
    } catch (error) {
      console.error('获取消息失败:', error);
    }
  };

  const searchUsers = async () => {
    if (searchKeyword.length < 2) {
      setUsers([]);
      return;
    }
    try {
      const response = await userAPI.searchUsers(searchKeyword);
      setUsers(response.data.users.filter(u => u.id !== user.id));
    } catch (error) {
      console.error('搜索用户失败:', error);
    }
  };

  useEffect(() => {
    if (searchKeyword) {
      searchUsers();
    } else {
      setUsers([]);
    }
  }, [searchKeyword]);

  const handleSelectUser = (selectedUser) => {
    setCurrentConversation(selectedUser.id);
    setShowUserSearch(false);
    setSearchKeyword('');
    setUsers([]);
  };

  const handleSendMessage = () => {
    if (!newMessage.trim() || !currentConversation) return;

    socketService.sendMessage(currentConversation, newMessage);
    addMessage({
      id: Date.now(),
      sender_id: user.id,
      receiver_id: currentConversation,
      content: newMessage,
      created_at: new Date().toISOString(),
      sender_username: user.username,
      sender_avatar: user.avatar,
    });
    setNewMessage('');
  };

  const formatTime = (date) => {
    const d = new Date(date);
    return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  };

  const getOtherUser = (conv) => {
    if (conv.sender_id === user.id) {
      return {
        id: conv.receiver_id,
        username: conv.receiver_username,
        avatar: conv.receiver_avatar,
      };
    }
    return {
      id: conv.sender_id,
      username: conv.sender_username,
      avatar: conv.sender_avatar,
    };
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      
      <main className="flex-1 flex">
        <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-4">私信</h2>
            <Button className="w-full" onClick={() => setShowUserSearch(true)}>
              <UserIcon className="w-5 h-5" />
              新建对话
            </Button>
          </div>

          {showUserSearch && (
            <div className="p-4 border-b border-gray-100">
              <Input
                placeholder="搜索用户..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
              {users.length > 0 && (
                <div className="mt-2 space-y-1">
                  {users.map(u => (
                    <button
                      key={u.id}
                      onClick={() => handleSelectUser(u)}
                      className="w-full flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg text-left"
                    >
                      <img
                        src={u.avatar || '/uploads/default-avatar.png'}
                        alt={u.username}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <span className="font-medium">{u.username}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex-1 overflow-y-auto">
            {conversations.length > 0 ? (
              conversations.map((conv) => {
                const otherUser = getOtherUser(conv);
                const isActive = currentConversation === otherUser.id;
                return (
                  <button
                    key={`${otherUser.id}-${conv.id}`}
                    onClick={() => setCurrentConversation(otherUser.id)}
                    className={`w-full flex items-center gap-3 p-4 hover:bg-gray-50 transition-colors ${
                      isActive ? 'bg-primary-50' : ''
                    }`}
                  >
                    <div className="relative">
                      <img
                        src={otherUser.avatar || '/uploads/default-avatar.png'}
                        alt={otherUser.username}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0 text-left">
                      <p className="font-medium text-gray-900 truncate">{otherUser.username}</p>
                      <p className="text-sm text-gray-500 truncate">{conv.content}</p>
                    </div>
                    <span className="text-xs text-gray-400">
                      {formatTime(conv.created_at)}
                    </span>
                  </button>
                );
              })
            ) : (
              <div className="p-8 text-center text-gray-500">
                <p>暂无会话</p>
                <p className="text-sm mt-1">开始新的对话吧</p>
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 flex flex-col bg-gray-50">
          {currentConversation ? (
            <>
              <div className="p-4 bg-white border-b border-gray-100">
                <h3 className="font-medium text-gray-900">
                  {conversations.find(c => 
                    c.sender_id === currentConversation || c.receiver_id === currentConversation
                  )?.receiver_username || conversations.find(c => 
                    c.sender_id === currentConversation || c.receiver_id === currentConversation
                  )?.sender_username || '对话'}
                </h3>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg) => {
                  const isMe = msg.sender_id === user.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isMe ? 'justify-end' : 'justify-start'} animate-fade-in`}
                    >
                      <div className={`max-w-xs lg:max-w-md ${isMe ? 'order-2' : ''}`}>
                        <div
                          className={`px-4 py-2 rounded-2xl ${
                            isMe
                              ? 'gradient-primary text-white rounded-br-md'
                              : 'bg-white text-gray-900 rounded-bl-md'
                          }`}
                        >
                          <p>{msg.content}</p>
                        </div>
                        <p className={`text-xs text-gray-400 mt-1 ${isMe ? 'text-right' : ''}`}>
                          {formatTime(msg.created_at)}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              <div className="p-4 bg-white border-t border-gray-100">
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    placeholder="输入消息..."
                    className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  />
                  <Button onClick={handleSendMessage}>
                    <Send className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <Send className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p>选择一个对话开始聊天</p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Chat;
