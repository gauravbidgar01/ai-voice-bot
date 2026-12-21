const authService = require('../services/auth.service');

module.exports = {
  register: async (request, reply) => { 
    try {
      const { name, email, password } = request.body;
      if (!name || !email || !password) {
        return reply.status(400).send({ success: false, error: 'Please provide all fields' });
      }
      
      const { user, token } = await authService.register(name, email, password);
      reply.send({ success: true, data: { user, token } });
    } catch (error) {
      reply.status(400).send({ success: false, error: error.message });
    }
  },
  
  login: async (request, reply) => { 
    try {
      const { email, password } = request.body;
      if (!email || !password) {
        return reply.status(400).send({ success: false, error: 'Please provide all fields' });
      }
      
      const { user, token } = await authService.login(email, password);
      reply.send({ success: true, data: { user, token } });
    } catch (error) {
      reply.status(401).send({ success: false, error: error.message });
    }
  },
  
  me: async (request, reply) => { 
    try {
      // Very basic token extraction for /me
      const authHeader = request.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return reply.status(401).send({ success: false, error: 'Unauthorized' });
      }
      
      const token = authHeader.split(' ')[1];
      const decoded = authService.verifyToken(token);
      
      if (!decoded) {
        return reply.status(401).send({ success: false, error: 'Invalid token' });
      }
      
      const user = await authService.getUserById(decoded.id);
      reply.send({ success: true, data: user });
    } catch (error) {
      reply.status(500).send({ success: false, error: error.message });
    }
  },
};
