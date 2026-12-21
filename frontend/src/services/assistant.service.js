import api from './api';

export const chatWithAssistant = async (conversationId, message, language, tool_execution = null) => {
  const response = await api.post('/assistant/chat', {
    conversationId,
    message,
    language,
    tool_execution
  });
  return response.data;
};

export const getConversations = async () => {
  const response = await api.get('/conversations');
  return response.data;
};

export const getMessages = async (conversationId) => {
  const response = await api.get(`/conversations/${conversationId}/messages`);
  return response.data;
};

export const getMemories = async () => {
  const response = await api.get('/memories');
  return response.data;
};

export const deleteMemory = async (id) => {
  const response = await api.delete(`/memories/${id}`);
  return response.data;
};
