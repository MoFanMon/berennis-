import { io } from 'socket.io-client';

class SocketService {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
  }

  connect(token) {
    if (this.socket?.connected) {
      return this.socket;
    }

    this.socket = io('/', {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    this.socket.on('connect', () => {
      console.log('Socket connected');
    });

    this.socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    this.socket.on('error', (error) => {
      console.error('Socket error:', error);
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  sendMessage(receiverId, content) {
    if (!this.socket?.connected) {
      console.error('Socket not connected');
      return;
    }
    this.socket.emit('private_message', { receiver_id: receiverId, content });
  }

  markAsRead(senderId) {
    if (!this.socket?.connected) {
      return;
    }
    this.socket.emit('mark_read', { sender_id: senderId });
  }

  startTyping(receiverId) {
    if (!this.socket?.connected) {
      return;
    }
    this.socket.emit('typing', { receiver_id: receiverId });
  }

  stopTyping(receiverId) {
    if (!this.socket?.connected) {
      return;
    }
    this.socket.emit('stop_typing', { receiver_id: receiverId });
  }

  onMessage(callback) {
    this.socket?.on('new_message', (data) => {
      callback(data.message);
    });
    
    this.socket?.on('message_sent', (data) => {
      callback(data.message);
    });
  }

  onMessagesRead(callback) {
    this.socket?.on('messages_read', (data) => {
      callback(data.reader_id);
    });
  }

  onTyping(callback) {
    this.socket?.on('user_typing', (data) => {
      callback(data.user_id, data.typing);
    });
  }

  onOnlineUsers(callback) {
    this.socket?.on('online_users', (data) => {
      callback(data.users);
    });
  }

  removeListener(event) {
    this.socket?.off(event);
  }

  get isConnected() {
    return this.socket?.connected || false;
  }
}

export const socketService = new SocketService();
export default socketService;
