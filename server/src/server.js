import { createServer } from 'node:http';
import app from './app.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { env } from './config/env.js';
import { attachSocketServer } from './realtime/socket.js';
import { ensureSystemAdmin } from './modules/auth/auth.service.js';

let httpServer;
let socketServer;
let isShuttingDown = false;

async function startServer() {
  await connectDatabase();
  await ensureSystemAdmin();

  httpServer = createServer(app);
  socketServer = attachSocketServer(httpServer);
  app.set('socketServer', socketServer);

  await new Promise((resolve, reject) => {
    const handleError = (error) => reject(error);
    httpServer.once('error', handleError);
    httpServer.listen(env.port, () => {
      httpServer.off('error', handleError);
      resolve();
    });
  });

  console.info(`API server listening on http://localhost:${env.port}`);
}

async function shutdown(signal) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.info(`${signal} received. Shutting down PulseChat server.`);

  try {
    if (socketServer) {
      await new Promise((resolve, reject) => {
        socketServer.close((error) => (error ? reject(error) : resolve()));
      });
    } else if (httpServer?.listening) {
      await new Promise((resolve, reject) => {
        httpServer.close((error) => (error ? reject(error) : resolve()));
      });
    }

    await disconnectDatabase();
  } catch (error) {
    console.error('Error while shutting down the server:', error);
    process.exitCode = 1;
  }
}

process.once('SIGINT', () => void shutdown('SIGINT'));
process.once('SIGTERM', () => void shutdown('SIGTERM'));

startServer().catch(async (error) => {
  console.error('Failed to start PulseChat server:', error);
  await disconnectDatabase();
  process.exitCode = 1;
});
