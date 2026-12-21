const authController = require('../controllers/auth.controller');

async function routes(fastify, options) {
  fastify.post('/register', authController.register);
  fastify.post('/login', authController.login);
  fastify.get('/me', authController.me);
}

module.exports = routes;
