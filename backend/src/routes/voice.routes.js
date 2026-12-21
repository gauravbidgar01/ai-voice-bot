const voiceController = require('../controllers/voice.controller');

async function routes(fastify, options) {
  fastify.post('/transcribe', voiceController.transcribe);
  fastify.post('/speak', voiceController.speak);
}

module.exports = routes;
