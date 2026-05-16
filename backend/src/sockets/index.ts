import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import { env } from '../config/env';
import { logger } from '../utils/logger';
import { verifyAccessToken } from '../utils/jwt';
import { prisma } from '../config/database';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  username?: string;
}

let io: Server;

export const initSocketServer = (httpServer: HttpServer): Server => {
  io = new Server(httpServer, {
    cors: {
      origin: env.ALLOWED_ORIGINS.split(',').map((o) => o.trim()),
      credentials: true,
      methods: ['GET', 'POST'],
    },
    transports: ['websocket', 'polling'],
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  // ─── Auth Middleware ────────────────────────────────────────────────────
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token =
        (socket.handshake.auth.token as string) ||
        (socket.handshake.headers.authorization?.split(' ')[1] as string);

      if (!token) {
        return next(new Error('Authentication required'));
      }

      const decoded = verifyAccessToken(token);
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId, isActive: true },
        select: { id: true, username: true },
      });

      if (!user) return next(new Error('User not found'));

      socket.userId = user.id;
      socket.username = user.username;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  // ─── Connection Handler ────────────────────────────────────────────────
  io.on('connection', (socket: AuthenticatedSocket) => {
    logger.info(`⚡ Socket connected: ${socket.id} | user: ${socket.userId}`);

    // Join personal room for targeted notifications
    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
    }

    // ─── Note Room Events ─────────────────────────────────────────────
    socket.on('note:join', (noteId: string) => {
      socket.join(`note:${noteId}`);
      socket.to(`note:${noteId}`).emit('note:user_joined', {
        userId: socket.userId,
        username: socket.username,
        timestamp: new Date(),
      });
      logger.info(`User ${socket.userId} joined note room: ${noteId}`);
    });

    socket.on('note:leave', (noteId: string) => {
      socket.leave(`note:${noteId}`);
      socket.to(`note:${noteId}`).emit('note:user_left', {
        userId: socket.userId,
        username: socket.username,
        timestamp: new Date(),
      });
    });

    // ─── Typing Indicators ────────────────────────────────────────────
    socket.on('note:typing_start', (noteId: string) => {
      socket.to(`note:${noteId}`).emit('note:typing', {
        userId: socket.userId,
        username: socket.username,
        isTyping: true,
      });
    });

    socket.on('note:typing_stop', (noteId: string) => {
      socket.to(`note:${noteId}`).emit('note:typing', {
        userId: socket.userId,
        username: socket.username,
        isTyping: false,
      });
    });

    // ─── Note Content Broadcast ───────────────────────────────────────
    socket.on(
      'note:content_change',
      (data: { noteId: string; content: string; cursorPosition?: number }) => {
        socket.to(`note:${data.noteId}`).emit('note:content_updated', {
          userId: socket.userId,
          content: data.content,
          cursorPosition: data.cursorPosition,
          timestamp: new Date(),
        });
      },
    );

    // ─── Cursor Presence ──────────────────────────────────────────────
    socket.on(
      'note:cursor_move',
      (data: { noteId: string; position: number }) => {
        socket.to(`note:${data.noteId}`).emit('note:cursor_position', {
          userId: socket.userId,
          username: socket.username,
          position: data.position,
        });
      },
    );

    // ─── Disconnect ───────────────────────────────────────────────────
    socket.on('disconnect', (reason) => {
      logger.info(
        `🔌 Socket disconnected: ${socket.id} | reason: ${reason}`,
      );
    });
  });

  logger.info('✅ Socket.io server initialised');
  return io;
};

/**
 * Broadcast a notification to a specific user's personal room.
 */
export const emitToUser = (
  userId: string,
  event: string,
  data: unknown,
): void => {
  if (io) {
    io.to(`user:${userId}`).emit(event, data);
  }
};

/**
 * Broadcast an event to all users in a note room.
 */
export const emitToNote = (
  noteId: string,
  event: string,
  data: unknown,
): void => {
  if (io) {
    io.to(`note:${noteId}`).emit(event, data);
  }
};

export { io };
