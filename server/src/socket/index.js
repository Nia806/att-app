import { Server } from 'socket.io';
import { verifyAccessToken } from '../lib/jwt.js';
import { env } from '../config/env.js';

/**
 * Configure Socket.IO server with JWT authentication
 */
export function setupSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: env.CORS_ORIGIN.split(',').map(s => s.trim()),
      credentials: true,
    },
  });

  // Authentication middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication required'));
    }

    try {
      const decoded = verifyAccessToken(token);
      socket.user = decoded;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.user.email} (${socket.user.role})`);

    // Join attendance session room
    socket.on('attendance:join', (sessionId) => {
      socket.join(`session:${sessionId}`);
      console.log(`${socket.user.email} joined session ${sessionId}`);
    });

    // Leave attendance session room
    socket.on('attendance:leave', (sessionId) => {
      socket.leave(`session:${sessionId}`);
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.user.email}`);
    });
  });

  return io;
}
