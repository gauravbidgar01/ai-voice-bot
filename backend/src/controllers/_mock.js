// Controllers
const authController = {
  register: async (request, reply) => { reply.send({ success: true, message: 'Register placeholder' }); },
  login: async (request, reply) => { reply.send({ success: true, message: 'Login placeholder' }); },
  me: async (request, reply) => { reply.send({ success: true, message: 'Me placeholder' }); },
};

const assistantController = {
  chat: async (request, reply) => { reply.send({ success: true, message: 'Chat placeholder' }); },
  voice: async (request, reply) => { reply.send({ success: true, message: 'Voice placeholder' }); },
};

const chatController = {
  getAll: async (request, reply) => { reply.send({ success: true, data: [] }); },
  create: async (request, reply) => { reply.send({ success: true, data: {} }); },
  getOne: async (request, reply) => { reply.send({ success: true, data: {} }); },
  delete: async (request, reply) => { reply.send({ success: true }); },
  getMessages: async (request, reply) => { reply.send({ success: true, data: [] }); },
};

const memoryController = {
  getAll: async (request, reply) => { reply.send({ success: true, data: [] }); },
  create: async (request, reply) => { reply.send({ success: true, data: {} }); },
  update: async (request, reply) => { reply.send({ success: true, data: {} }); },
  delete: async (request, reply) => { reply.send({ success: true }); },
};

const voiceController = {
  transcribe: async (request, reply) => { reply.send({ success: true, data: {} }); },
  speak: async (request, reply) => { reply.send({ success: true, data: {} }); },
};

module.exports = {
  authController,
  assistantController,
  chatController,
  memoryController,
  voiceController
};
