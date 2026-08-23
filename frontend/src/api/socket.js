import { io } from 'socket.io-client';

let socket = null;

export const initSocket = (user, userType) => {
  if (socket) return socket;

  const backendUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  socket = io(backendUrl, {
    transports: ['websocket', 'polling'],
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 2000,
  });

  socket.on('connect', () => {
    console.log('🔌 Real Socket.IO connected:', socket.id);
    if (user?.id) {
      socket.emit('join', { userId: user.id, userType });
    }
    if (userType === 'admin') {
      socket.emit('join-admin');
    }
    if (userType === 'vendor' && user?.id) {
      socket.emit('join-vendor', { vendorId: user.id });
    }
  });

  socket.on('disconnect', (reason) => {
    console.log('🔌 Socket disconnected:', reason);
  });

  socket.on('connect_error', (error) => {
    console.warn('🔌 Socket connection error:', error.message);
  });

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
