import { create } from 'zustand';
import socketService from '../services/socket';

const useChatStore = create((set, get) => ({
  conversations: [],
  currentConversation: null,
  messages: [],
  unreadCount: 0,
  typingUsers: {},
  onlineUsers: [],

  setConversations: (conversations) => set({ conversations }),

  setCurrentConversation: (userId) => {
    set({ currentConversation: userId });
  },

  addMessage: (message) => {
    const { messages } = get();
    if (!messages.find(m => m.id === message.id)) {
      set({ messages: [...messages, message] });
    }
  },

  setMessages: (messages) => set({ messages }),

  clearMessages: () => set({ messages: [] }),

  setUnreadCount: (count) => set({ unreadCount: count }),

  incrementUnread: () => set((state) => ({ unreadCount: state.unreadCount + 1 })),

  decrementUnread: (count = 1) => set((state) => ({ 
    unreadCount: Math.max(0, state.unreadCount - count) 
  })),

  setTyping: (userId, isTyping) => {
    set((state) => {
      const newTyping = { ...state.typingUsers };
      if (isTyping) {
        newTyping[userId] = true;
      } else {
        delete newTyping[userId];
      }
      return { typingUsers: newTyping };
    });
  },

  setOnlineUsers: (users) => set({ onlineUsers: users }),

  isOnline: (userId) => get().onlineUsers.includes(userId),

  initializeSocketListeners: () => {
    socketService.onMessage((message) => {
      const { user } = get();
      if (message.sender_id !== user.id) {
        get().incrementUnread();
      }
      get().addMessage(message);
    });

    socketService.onMessagesRead((readerId) => {
      const { messages, currentConversation } = get();
      if (currentConversation === readerId) {
        set({
          messages: messages.map(m => 
            m.sender_id === readerId && m.receiver_id === user?.id 
              ? { ...m, read_status: true } 
              : m
          )
        });
      }
    });

    socketService.onTyping((userId, isTyping) => {
      get().setTyping(userId, isTyping);
    });

    socketService.onOnlineUsers((users) => {
      get().setOnlineUsers(users);
    });
  },
}));

export default useChatStore;
