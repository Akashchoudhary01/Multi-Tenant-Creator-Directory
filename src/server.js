const app = require('./app');
const { connectDB } = require('./config/db');
const { env } = require('./config/env');
const logger = require('./utils/logger');

let server;

connectDB()
  .then(() => {
    server = app.listen(env.PORT, () => {
      logger.info(`Server listening on port ${env.PORT} [${env.NODE_ENV}]`);
    });
  })
  .catch((err) => {
    logger.error('Failed to connect to MongoDB', err);
    process.exit(1);
  });

const exitHandler = () => {
  if (server) {
    server.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
};

process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception', err);
  exitHandler();
});

process.on('unhandledRejection', (err) => {
  logger.error('Unhandled Rejection', err);
  exitHandler();
});

process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  if (server) server.close();
});
