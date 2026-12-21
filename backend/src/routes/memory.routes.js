const memoryController = require('../controllers/memory.controller');

async function routes(fastify, options) {
  fastify.get('/', memoryController.getAll);
  fastify.post('/', memoryController.create);
  fastify.put('/:id', memoryController.update);
  fastify.delete('/:id', memoryController.delete);
}

module.exports = routes;
