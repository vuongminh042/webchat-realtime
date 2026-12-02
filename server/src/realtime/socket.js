import { Server } from 'socket.io';
import { env } from '../config/env.js';

export function attachSocketServer(httpServer) {
  return new Server(httpServer, {
    cors: {
      origin: env.clientOrigins,
      credentials: true,
    },
  });
}
