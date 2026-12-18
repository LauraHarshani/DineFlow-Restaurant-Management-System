// src/services/socket.js
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const socket = io(SOCKET_URL, {
  autoConnect: false,
  transports: ['websocket', 'polling'],
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1500,
  auth: {
    token: localStorage.getItem('token'),
  },
});

// Local fallback event bus (same tab + cross-tab via BroadcastChannel)
const channel =
  typeof window !== 'undefined' && 'BroadcastChannel' in window
    ? new BroadcastChannel('dineflow-realtime')
    : null;

export const emitLocalRealtimeEvent = (event, payload) => {
  // Same tab listeners
  window.dispatchEvent(
    new CustomEvent('dineflow:realtime', { detail: { event, payload } })
  );
  // Other tabs
  channel?.postMessage({ event, payload });
};

export const subscribeLocalRealtime = (callback) => {
  const onCustom = (e) => callback(e.detail.event, e.detail.payload);
  const onChannel = (e) => callback(e.data.event, e.data.payload);

  window.addEventListener('dineflow:realtime', onCustom);
  channel?.addEventListener('message', onChannel);

  return () => {
    window.removeEventListener('dineflow:realtime', onCustom);
    channel?.removeEventListener('message', onChannel);
  };
};

export const connectSocket = (user) => {
  const token = localStorage.getItem('token');
  socket.auth = { token, role: user?.role, userId: user?.id };

  if (!socket.connected) socket.connect();

  socket.on('connect', () => {
    socket.emit('join_room', {
      role: user?.role || 'STAFF',
      station: user?.station || 'All Stations',
      userId: user?.id,
    });
  });
};

export const disconnectSocket = () => {
  if (socket.connected) socket.disconnect();
};