import { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
import { createSocket } from '../socket/socket.js';
import { useAuthContext } from './AuthContext.jsx';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { token, loading: authLoading } = useAuthContext();
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState(null);
  const socketRef = useRef(null);

  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.removeAllListeners();
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    setConnected(false);
    setConnecting(false);
  }, []);

  useEffect(() => {
    if (authLoading) return;

    if (!token) {
      disconnect();
      setError(null);
      return;
    }

    disconnect();
    setConnecting(true);
    setError(null);

    const socket = createSocket(token);
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      setConnecting(false);
      setError(null);
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    socket.on('connect_error', (err) => {
      setConnected(false);
      setConnecting(false);
      setError(err.message || 'Connection failed');
    });

    socket.connect();

    return () => disconnect();
  }, [token, authLoading, disconnect]);

  const getSocket = () => socketRef.current;

  return (
    <SocketContext.Provider value={{ connected, connecting, error, getSocket }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocketContext() {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocketContext must be used within SocketProvider');
  return ctx;
}
