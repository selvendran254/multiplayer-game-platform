import { filterChatMessage, isChatAllowed } from '../utils/chatFilter.js';
import { addChatMessage } from './roomManager.js';

export function registerChatEvents(io, socket) {
  socket.on('chat:message', ({ code, text }) => {
    if (!isChatAllowed(text)) return;

    const filtered = filterChatMessage(text);
    const message = {
      id: Date.now().toString(),
      userId: socket.userId,
      username: socket.username,
      text: filtered,
      timestamp: new Date().toISOString(),
    };

    addChatMessage(code, message);
    io.to(code).emit('chat:message', message);
  });
}
