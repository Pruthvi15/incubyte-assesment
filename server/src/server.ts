import { buildApp } from './app.js';
import { env } from './config/env.js';

/**
 * Process entry point. Builds the app and starts listening. Handles graceful
 * shutdown on SIGINT/SIGTERM so Prisma disconnects cleanly (onClose hook).
 */
async function main(): Promise<void> {
  const app = await buildApp();

  const shutdown = async (signal: string): Promise<void> => {
    app.log.info(`Received ${signal}, shutting down...`);
    await app.close();
    process.exit(0);
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));

  try {
    await app.listen({ host: env.host, port: env.port });
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

void main();
