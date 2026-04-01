const MessageService = require('../services/MessageService');
const AuthService = require('../services/AuthService');

const onlineUsers = new Map();

const setupSocketHandlers = (io) => {
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('认证失败'));
    }

    try {
      const decoded = AuthService.verifyToken(token);
      socket.userId = decoded.id;
      next();
    } catch (error) {
      next(new Error('无效的令牌'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`用户 ${socket.userId} 已连接`);
    
    onlineUsers.set(socket.userId, socket.id);

    socket.join(`user:${socket.userId}`);

    socket.on('private_message', async (data) => {
      try {
        const { receiver_id, content } = data;
        
        if (!receiver_id || !content) {
          socket.emit('error', { message: '接收者和内容不能为空' });
          return;
        }

        const message = await MessageService.sendMessage(socket.userId, receiver_id, content);

        socket.emit('message_sent', { message });

        const receiverSocketId = onlineUsers.get(parseInt(receiver_id));
        if (receiverSocketId) {
          io.to(receiverSocketId).emit('new_message', { message });
        }
      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });

    socket.on('mark_read', async (data) => {
      try {
        const { sender_id } = data;
        await MessageService.markAsRead(parseInt(sender_id), socket.userId);
        
        const senderSocketId = onlineUsers.get(parseInt(sender_id));
        if (senderSocketId) {
          io.to(senderSocketId).emit('messages_read', { reader_id: socket.userId });
        }
      } catch (error) {
        socket.emit('error', { message: error.message });
      }
    });

    socket.on('typing', (data) => {
      const { receiver_id } = data;
      const receiverSocketId = onlineUsers.get(parseInt(receiver_id));
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('user_typing', { 
          user_id: socket.userId,
          typing: true 
        });
      }
    });

    socket.on('stop_typing', (data) => {
      const { receiver_id } = data;
      const receiverSocketId = onlineUsers.get(parseInt(receiver_id));
      if (receiverSocketId) {
        io.to(receiverSocketId).emit('user_typing', { 
          user_id: socket.userId,
          typing: false 
        });
      }
    });

    socket.on('get_online_users', () => {
      const users = Array.from(onlineUsers.keys());
      socket.emit('online_users', { users });
    });

    socket.on('disconnect', () => {
      console.log(`用户 ${socket.userId} 已断开连接`);
      onlineUsers.delete(socket.userId);
    });
  });
};

module.exports = setupSocketHandlers;
