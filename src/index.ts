import { sequelize } from '@models/db';
import logger from '@utils/logger.util';
import { createApp } from './app';
import { setTimeout, clearTimeout } from 'timers';
const PORT: number = parseInt(process.env.PORT as string, 10) || 3000;

async function bootstrap() {
  await sequelize.authenticate();
  logger.info('Database connection established successfully.');

  const app = createApp();

  const server = app.listen(PORT, () => {
    logger.info(`Server running on port ${PORT} in [${process.env.NODE_ENV}] mode`);
  });

  const shutdown = (signal: string, exitCode = 0) => {
    logger.info(`Received ${signal}. Shutting down gracefully...`);

    // لو الإغلاق العادي علّق (connections عالقة)، اقفل بالقوة بعد 10 ثواني
    const forceExit = setTimeout(() => {
      logger.error('Forced shutdown: graceful close timed out.');
      process.exit(1);
    }, 10_000);

    server.close(async () => {
      clearTimeout(forceExit);
      try {
        await sequelize.close();
      } catch (err) {
        logger.error('Error closing DB connection:', err);
      } finally {
        process.exit(exitCode);
      }
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('uncaughtException', (err) => {
    logger.error('Uncaught Exception!', err);
    shutdown('uncaughtException', 1);
  });
  process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled Rejection!', reason);
    shutdown('unhandledRejection', 1);
  });
}

bootstrap().catch((error) => {
  logger.error('Unable to start server:', error);
  process.exit(1);
});