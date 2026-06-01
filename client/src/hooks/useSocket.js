import { useSocketContext } from '../context/SocketContext.jsx';

export function useSocket() {
  const { connected, connecting, error, getSocket } = useSocketContext();

  const emit = (event, payload) =>
    new Promise((resolve, reject) => {
      const socket = getSocket();
      if (!socket) {
        reject(new Error('Socket not initialized. Please wait or re-login.'));
        return;
      }

      const tryEmit = () => {
        if (!socket.connected) {
          reject(new Error(error || 'Not connected to server. Is the backend running?'));
          return;
        }
        socket.emit(event, payload, (response) => {
          if (response?.ok === false) reject(new Error(response.error || 'Failed'));
          else resolve(response);
        });
      };

      if (socket.connected) tryEmit();
      else {
        const onConnect = () => {
          socket.off('connect', onConnect);
          tryEmit();
        };
        socket.once('connect', onConnect);
        setTimeout(() => {
          socket.off('connect', onConnect);
          if (!socket.connected) reject(new Error('Connection timeout. Check server.'));
        }, 8000);
      }
    });

  const on = (event, handler) => {
    const socket = getSocket();
    if (!socket) return () => {};
    socket.on(event, handler);
    return () => socket.off(event, handler);
  };

  return { connected, connecting, error, emit, on, socket: getSocket() };
}
