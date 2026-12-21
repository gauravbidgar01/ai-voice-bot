const chatController = require('../controllers/chat.controller');

async function routes(fastify, options) {
  fastify.get('/', chatController.getAll);
  fastify.post('/', chatController.create);
  fastify.get('/:id', chatController.getOne);
  fastify.delete('/:id', chatController.delete);
  fastify.get('/:id/messages', chatController.getMessages);
}

module.exports = routes;
