const assistantController = require('../controllers/assistant.controller');

async function routes(fastify, options) {
  fastify.post('/chat', assistantController.chat);
  fastify.post('/voice', assistantController.voice);
}

module.exports = routes;
