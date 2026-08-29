import { create } from 'zustand';
import { chatService } from '../services/chatService';

export const useChatStore = create((set, get) => ({
  conversations: [],
  activeConversation: null,
  messages: [],
  isLoadingConversations: false,
  isLoadingMessages: false,
  isSending: false,
  streamingMessage: null,
  currentSources: [],
  selectedCategory: 'All',
  selectedDepartment: 'All',
  error: null,

  setCategoryFilter: (category) => set({ selectedCategory: category }),
  setDepartmentFilter: (department) => set({ selectedDepartment: department }),

  fetchConversations: async (page = 1, limit = 50) => {
    set({ isLoadingConversations: true });
    try {
      const data = await chatService.listConversations(page, limit);
      set({
        conversations: data.data || [],
        isLoadingConversations: false,
        error: null
      });
    } catch (err) {
      set({ isLoadingConversations: false, error: err.message });
    }
  },

  selectConversation: async (conversationId) => {
    set({ isLoadingMessages: true, activeConversation: null, messages: [], currentSources: [] });
    try {
      const data = await chatService.getConversation(conversationId);
      set({
        activeConversation: data.data.conversation,
        messages: data.data.messages || [],
        isLoadingMessages: false
      });
    } catch (err) {
      set({ isLoadingMessages: false, error: err.message });
    }
  },

  createNewConversation: async (title = 'New Conversation') => {
    try {
      const res = await chatService.createConversation(title);
      const newConv = res.data;
      set((state) => ({
        conversations: [newConv, ...state.conversations],
        activeConversation: newConv,
        messages: [],
        currentSources: []
      }));
      return newConv;
    } catch (err) {
      set({ error: err.message });
      throw err;
    }
  },

  deleteConversation: async (conversationId) => {
    try {
      await chatService.deleteConversation(conversationId);
      set((state) => {
        const remaining = state.conversations.filter(c => c._id !== conversationId);
        const isActive = state.activeConversation?._id === conversationId;
        return {
          conversations: remaining,
          activeConversation: isActive ? null : state.activeConversation,
          messages: isActive ? [] : state.messages
        };
      });
    } catch (err) {
      set({ error: err.message });
    }
  },

  updateConversationTitle: async (conversationId, title) => {
    try {
      const res = await chatService.updateTitle(conversationId, title);
      const updated = res.data;
      set((state) => ({
        conversations: state.conversations.map(c => c._id === conversationId ? updated : c),
        activeConversation: state.activeConversation?._id === conversationId ? updated : state.activeConversation
      }));
    } catch (err) {
      set({ error: err.message });
    }
  },

  sendMessage: async (content, conversationId = null) => {
    const { activeConversation, selectedCategory, selectedDepartment, createNewConversation } = get();
    let currentConv = activeConversation;

    if (!currentConv && !conversationId) {
      currentConv = await createNewConversation(content.slice(0, 35) + '...');
    }

    const targetId = conversationId || currentConv._id;

    // Temporary optimistic user message
    const tempUserMsg = {
      _id: `temp-${Date.now()}`,
      conversationId: targetId,
      role: 'user',
      content,
      createdAt: new Date().toISOString()
    };

    set((state) => ({
      messages: [...state.messages, tempUserMsg],
      isSending: true,
      streamingMessage: '',
      currentSources: []
    }));

    try {
      let accumulatedText = '';

      await chatService.sendMessageStream(targetId, {
        content,
        filters: {
          category: selectedCategory !== 'All' ? selectedCategory : undefined,
          department: selectedDepartment !== 'All' ? selectedDepartment : undefined
        },
        onSources: (sources) => {
          set({ currentSources: sources });
        },
        onChunk: (chunk) => {
          accumulatedText += chunk;
          set({ streamingMessage: accumulatedText });
        },
        onDone: (finalAssistantMsg) => {
          set((state) => ({
            messages: [...state.messages, finalAssistantMsg],
            streamingMessage: null,
            isSending: false
          }));
          // Refresh conversations to update order/title
          get().fetchConversations();
        },
        onError: (err) => {
          set({ isSending: false, streamingMessage: null, error: err.message });
        }
      });
    } catch (err) {
      set({ isSending: false, streamingMessage: null, error: err.message });
    }
  },

  submitFeedback: async (messageId, rating, comment = '') => {
    try {
      await chatService.submitFeedback(messageId, { rating, comment });
    } catch (err) {
      console.error('Feedback error:', err);
    }
  }
}));
