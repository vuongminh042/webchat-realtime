import { Server } from 'socket.io';
import { env } from '../config/env.js';
import { getCookieToken } from '../modules/auth/auth.middleware.js';
import { getSessionUser, toPublicUser } from '../modules/auth/auth.service.js';

export function attachSocketServer(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: env.clientOrigins,
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    try {
      const token = getCookieToken({ headers: { cookie: socket.handshake.headers.cookie || '' } });
      if (!token) throw new Error('Authentication required.');
      const user = await getSessionUser(token);
      socket.data.user = toPublicUser(user);
      next();
    } catch {
      next(new Error('Authentication required.'));
    }
  });

  io.on('connection', (socket) => {
    socket.join(`user:${socket.data.user.id}`);
    if (socket.data.user.role === 'admin') {
      socket.join('admin:users');
    }
  });

  return io;
}
