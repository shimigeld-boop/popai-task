import app from "./app";
import { config } from "./config/config";
import { logger } from "./utils/logger";

const startServer = async () => {
  try {
    // Verify database connection by getting the service instance
    await import('./services/calls.service').then(({ CallsService }) => {
      CallsService.getInstance();
    });

    const server = app.listen(config.server.port, () => {
      logger.info(`
✅ Calls Service is running:
   - Port: ${config.server.port}
   - Environment: ${config.server.env}
   - Health Check: http://localhost:${config.server.port}/health
   - API Endpoint: http://localhost:${config.server.port}/api/calls
      `);
    });

    // Handle server-specific errors
    server.on('error', (error: NodeJS.ErrnoException) => {
      if (error.code === 'EADDRINUSE') {
        logger.error(`Port ${config.server.port} is already in use`);
      } else {
        logger.error('Server error:', error);
      }
      process.exit(1);
    });

  } catch (error) {
    logger.error('Failed to start service:', error);
    process.exit(1);
  }
};

// Handle unhandled rejections and exceptions
process.on('unhandledRejection', (err) => {
  logger.error('Unhandled Promise Rejection:', err);
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception:', err);
  process.exit(1);
});

// Handle shutdown signals
process.on('SIGTERM', () => {
  logger.info('Received SIGTERM. Performing graceful shutdown...');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('Received SIGINT. Performing graceful shutdown...');
  process.exit(0);
});

startServer().catch((error) => {
  logger.error('Failed to start the service:', error);
  process.exit(1);
});
