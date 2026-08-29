import api from './api';
import { API_BASE_URL } from '../utils/constants';

export const chatService = {
  listConversations: async (page = 1, limit = 20) => {
    const res = await api.get(`/chat/conversations?page=${page}&limit=${limit}`);
    return res.data;
  },

  createConversation: async (title = 'New Conversation') => {
    const res = await api.post('/chat/conversations', { title });
    return res.data;
  },

  getConversation: async (id) => {
    const res = await api.get(`/chat/conversations/${id}`);
    return res.data;
  },

  updateTitle: async (id, title) => {
    const res = await api.put(`/chat/conversations/${id}`, { title });
    return res.data;
  },

  deleteConversation: async (id) => {
    const res = await api.delete(`/chat/conversations/${id}`);
    return res.data;
  },

  sendMessage: async (id, { content, collectionName, filters }) => {
    const res = await api.post(`/chat/conversations/${id}/messages`, {
      content,
      collectionName,
      filters
    });
    return res.data;
  },

  sendMessageStream: async (id, { content, collectionName, filters, onChunk, onSources, onDone, onError }) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('collegerag_token') : '';

    try {
      const response = await fetch(`${API_BASE_URL}/chat/conversations/${id}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          content,
          collectionName,
          filters,
          stream: true
        })
      });

      if (!response.ok) {
        throw new Error(`Server returned error ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop(); // Keep incomplete line

        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.startsWith('data: ')) {
            const dataStr = trimmed.slice(6);
            try {
              const event = JSON.parse(dataStr);
              if (event.type === 'sources' && onSources) {
                onSources(event.sources);
              } else if (event.type === 'chunk' && onChunk) {
                onChunk(event.content);
              } else if (event.type === 'done' && onDone) {
                onDone(event.message);
              }
            } catch (err) {
              // Ignore partial JSON
            }
          }
        }
      }
    } catch (err) {
      if (onError) onError(err);
      else throw err;
    }
  },

  standaloneQuery: async ({ query, collectionName, filters }) => {
    const res = await api.post('/chat/query', { query, collectionName, filters });
    return res.data;
  },

  submitFeedback: async (messageId, { rating, comment }) => {
    const res = await api.post(`/chat/messages/${messageId}/feedback`, { rating, comment });
    return res.data;
  }
};
