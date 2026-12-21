const buildApp = require('./app');
const env = require('./config/env');

const startServer = async () => {
  try {
    const app = await buildApp();
    await app.listen({ port: env.PORT, host: '0.0.0.0' });
    console.log(`🚀 Mitra AI Backend running at http://localhost:${env.PORT}`);
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
};

// Trigger restart
startServer();
