import { Server } from 'socket.io';
import { verifyToken } from '../utils/jwtHelper.js';
import User from '../models/User.js';
import {
  createRoom, joinRoom, leaveRoom, setPlayerReady, getRoom, initRoomsFromRedis,
} from './roomManager.js';
import { registerGameEvents, sanitizeRoom } from './gameEvents.js';
import { registerChatEvents } from './chatEvents.js';
import { socketRateLimit } from '../middleware/rateLimit.js';
import { getAllowedOrigins } from '../utils/corsOrigins.js';

export function initSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: getAllowedOrigins(),
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication required'));
    try {
      const user = verifyToken(token);
      socket.userId = user.id;
      socket.username = user.username;
      await User.findByIdAndUpdate(user.id, { isOnline: true, lastSeen: new Date() });
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  initRoomsFromRedis();

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.username}`);
    socket.join(`user:${socket.userId}`);

    socket.on('room:create', async ({ type, password, isPrivate, isVsAI, options }, callback) => {
      if (!socketRateLimit(socket, 'room:create', 10)) {
        return callback?.({ ok: false, error: 'Rate limit exceeded' });
      }
      const room = await createRoom({
        hostId: socket.userId,
        username: socket.username,
        type,
        password,
        isPrivate,
        isVsAI,
        options,
      });
      socket.join(room.code);
      room.players[0].socketId = socket.id;
      callback?.({ ok: true, room: sanitizeRoom(room) });
    });

    socket.on('room:join', ({ code, password, asSpectator }, callback) => {
      const result = joinRoom(code, {
        userId: socket.userId,
        username: socket.username,
        socketId: socket.id,
        password,
        asSpectator,
      });
      if (!result.ok) return callback?.(result);
      socket.join(result.room.code);
      io.to(result.room.code).emit('room:update', sanitizeRoom(result.room));
      callback?.({ ok: true, room: sanitizeRoom(result.room), spectator: result.spectator });
    });

    socket.on('room:leave', ({ code }) => {
      socket.leave(code);
      const room = leaveRoom(code, socket.userId);
      if (room) io.to(code).emit('room:update', sanitizeRoom(room));
      else io.to(code).emit('room:closed');
    });

    socket.on('room:ready', ({ code, ready }, callback) => {
      const room = setPlayerReady(code, socket.userId, ready);
      if (!room) return callback?.({ ok: false, error: 'Room not found' });
      io.to(code).emit('room:update', sanitizeRoom(room));
      callback?.({ ok: true, room: sanitizeRoom(room) });
    });

    socket.on('room:get', ({ code }, callback) => {
      const room = getRoom(code);
      if (!room) return callback?.({ ok: false, error: 'Room not found' });
      callback?.({ ok: true, room: sanitizeRoom(room) });
    });

    socket.on('friend:invite', ({ code, friendId, gameType }) => {
      if (!code || !friendId) return;
      io.to(`user:${friendId}`).emit('friend:invited', {
        code,
        from: socket.username,
        fromId: socket.userId,
        gameType: gameType || 'chess',
      });
    });

    registerGameEvents(io, socket);
    registerChatEvents(io, socket);

    socket.on('disconnect', async () => {
      await User.findByIdAndUpdate(socket.userId, { isOnline: false, lastSeen: new Date() });
      console.log(`Socket disconnected: ${socket.username}`);
    });
  });

  return io;
}
