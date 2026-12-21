const memoryService = require('../services/memory.service');

module.exports = {
  getAll: async (request, reply) => {
    try {
      const userId = request.user?.id || 1;
      const memories = await memoryService.getMemoriesByUser(userId);
      reply.send({ success: true, data: memories });
    } catch (error) {
      reply.status(500).send({ success: false, error: 'Failed to fetch memories' });
    }
  },

  create: async (request, reply) => {
    try {
      const userId = request.user?.id || 1;
      const { key, value, type, importance, confidence } = request.body;
      if (!key || !value) return reply.status(400).send({ success: false, error: 'Key and value are required' });

      const memory = await memoryService.addMemory(userId, key, value, type || 'general', importance || 1, confidence || 1.0);
      reply.send({ success: true, data: memory });
    } catch (error) {
      reply.status(500).send({ success: false, error: 'Failed to create memory' });
    }
  },

  update: async (request, reply) => {
    try {
      const userId = request.user?.id || 1;
      const { id } = request.params;
      const { memory_value } = request.body;
      
      if (!memory_value) return reply.status(400).send({ success: false, error: 'Value is required' });

      const updated = await memoryService.updateMemory(id, userId, memory_value);
      if (!updated) return reply.status(404).send({ success: false, error: 'Not found' });

      reply.send({ success: true, data: updated });
    } catch (error) {
      reply.status(500).send({ success: false, error: 'Failed to update memory' });
    }
  },

  delete: async (request, reply) => {
    try {
      const userId = request.user?.id || 1;
      const { id } = request.params;
      await memoryService.deleteMemory(id, userId);
      reply.send({ success: true });
    } catch (error) {
      reply.status(500).send({ success: false, error: 'Failed to delete memory' });
    }
  },
};
