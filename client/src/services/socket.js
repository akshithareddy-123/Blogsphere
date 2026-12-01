import { io } from 'socket.io-client';
import { isDemoFallbackActive } from './api';

const rawApiUrl = import.meta.env.VITE_API_URL;
const isLocalHost =
  typeof window !== 'undefined' &&
  ['localhost', '127.0.0.1'].includes(window.location.hostname);

const SOCKET_URL = rawApiUrl || (typeof window !== 'undefined' ? window.location.origin : '');

let socket = null;

export const getSocket = () => {
  if (!rawApiUrl && (!isLocalHost || isDemoFallbackActive())) {
    return null;
  }

  if (!socket && SOCKET_URL) {
    socket = io(SOCKET_URL, {
      autoConnect: true,
      transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => {
      console.log('⚡ Socket connected to BlogSphere real-time gateway:', socket.id);
    });

    socket.on('disconnect', () => {
      console.log('🔌 Socket disconnected');
    });
  }
  return socket;
};

export default getSocket;
