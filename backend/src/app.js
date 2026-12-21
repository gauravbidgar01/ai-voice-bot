const fastify = require('fastify');
const cors = require('@fastify/cors');
const env = require('./config/env');

const buildApp = async () => {
    const app = fastify({
        logger: true,
    });

    // Register CORS
    await app.register(cors, {
        origin: env.FRONTEND_URL,
        methods: ['GET', 'POST', 'PUT', 'DELETE'],
    });

    // Health check route
    app.get('/health', async () => {
        return { status: 'ok', timestamp: new Date() };
    });

    // Register feature routes (to be implemented)
    app.register(require('./routes/auth.routes'), { prefix: '/api/auth' });
    app.register(require('./routes/assistant.routes'), { prefix: '/api/assistant' });
    app.register(require('./routes/chat.routes'), { prefix: '/api/conversations' });
    app.register(require('./routes/memory.routes'), { prefix: '/api/memories' });
    app.register(require('./routes/voice.routes'), { prefix: '/api/voice' });

    // Global error handler
    app.setErrorHandler((error, request, reply) => {
        app.log.error(error);
        reply.status(500).send({
            success: false,
            error: 'Internal Server Error',
            message: error.message
        });
    });

    return app;
};

module.exports = buildApp;
