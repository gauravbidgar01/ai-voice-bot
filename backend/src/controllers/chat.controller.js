const conversationService = require('../services/conversation.service');

module.exports = {
  getAll: async (request, reply) => {
    try {
      const userId = request.user?.id || 1;
      const convs = await conversationService.getConversationsByUser(userId);
      reply.send({ success: true, data: convs });
    } catch (error) {
      reply.status(500).send({ success: false, error: 'Failed to fetch conversations' });
    }
  },

  create: async (request, reply) => {
    try {
      const userId = request.user?.id || 1;
      const { title } = request.body || {};
      const conv = await conversationService.createConversation(userId, title);
      reply.send({ success: true, data: conv });
    } catch (error) {
      reply.status(500).send({ success: false, error: 'Failed to create conversation' });
    }
  },

  getOne: async (request, reply) => {
    try {
      const userId = request.user?.id || 1;
      const { id } = request.params;
      const conv = await conversationService.getConversationById(id, userId);
      if (!conv) return reply.status(404).send({ success: false, error: 'Not found' });
      reply.send({ success: true, data: conv });
    } catch (error) {
      reply.status(500).send({ success: false, error: 'Failed to fetch conversation' });
    }
  },

  delete: async (request, reply) => {
    try {
      const userId = request.user?.id || 1;
      const { id } = request.params;
      await conversationService.deleteConversation(id, userId);
      reply.send({ success: true });
    } catch (error) {
      reply.status(500).send({ success: false, error: 'Failed to delete conversation' });
    }
  },

  getMessages: async (request, reply) => {
    try {
      const userId = request.user?.id || 1;
      const { id } = request.params;
      
      // Verify owner
      const conv = await conversationService.getConversationById(id, userId);
      if (!conv) return reply.status(404).send({ success: false, error: 'Not found' });

      const messages = await conversationService.getMessagesByConversation(id);
      reply.send({ success: true, data: messages });
    } catch (error) {
      reply.status(500).send({ success: false, error: 'Failed to fetch messages' });
    }
  },
};
