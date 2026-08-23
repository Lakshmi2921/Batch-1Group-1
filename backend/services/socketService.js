const { Server } = require('socket.io');

let io;

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: (process.env.ALLOWED_ORIGINS || 'http://localhost:3000,http://localhost:5173')
        .split(',')
        .map((o) => o.trim()),
      methods: ['GET', 'POST'],
      credentials: true,
    },
    pingTimeout: 30000,
    pingInterval: 10000,
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // ── Join user-specific room ────────────────────────────────────────────────
    socket.on('join', ({ userId, userType }) => {
      if (userId) {
        socket.join(`user:${userId}`);
        socket.join(`role:${userType}`);
        console.log(`📥 Socket ${socket.id} joined rooms: user:${userId}, role:${userType}`);
      }
    });

    // ── Admin room join ────────────────────────────────────────────────────────
    socket.on('join-admin', () => {
      socket.join('admin-room');
    });

    // ── Vendor room join ───────────────────────────────────────────────────────
    socket.on('join-vendor', ({ vendorId }) => {
      if (vendorId) socket.join(`vendor:${vendorId}`);
    });

    // ── Acknowledge ping ──────────────────────────────────────────────────────
    socket.on('ping', () => socket.emit('pong'));

    socket.on('disconnect', (reason) => {
      console.log(`🔌 Socket disconnected: ${socket.id} — ${reason}`);
    });
  });

  console.log('✅ Socket.io initialized');
  return io;
};

// ── Emit helpers ──────────────────────────────────────────────────────────────

/**
 * Send notification to a specific user by their ID.
 */
const notifyUser = (userId, event, data) => {
  if (io) io.to(`user:${userId}`).emit(event, data);
};

/**
 * Broadcast to all admins.
 */
const notifyAdmins = (event, data) => {
  if (io) io.to('admin-room').emit(event, data);
};

/**
 * Broadcast to all connected clients.
 */
const broadcast = (event, data) => {
  if (io) io.emit(event, data);
};

/**
 * Emit low stock alert to vendor and admins.
 */
const emitLowStockAlert = (vendorId, productData) => {
  if (!io) return;
  const payload = { type: 'LOW_STOCK', timestamp: new Date(), ...productData };
  io.to(`vendor:${vendorId}`).emit('low-stock-alert', payload);
  io.to('admin-room').emit('low-stock-alert', payload);
};

/**
 * Emit order status update to customer.
 */
const emitOrderUpdate = (customerId, orderData) => {
  if (!io) return;
  io.to(`user:${customerId}`).emit('order-update', {
    type: 'ORDER_STATUS_UPDATE',
    timestamp: new Date(),
    ...orderData,
  });
};

/**
 * Emit real-time dashboard metric update to admins.
 */
const emitDashboardUpdate = (metrics) => {
  if (!io) return;
  io.to('admin-room').emit('dashboard-update', { timestamp: new Date(), metrics });
};

const getIO = () => io;

module.exports = {
  initSocket,
  getIO,
  notifyUser,
  notifyAdmins,
  broadcast,
  emitLowStockAlert,
  emitOrderUpdate,
  emitDashboardUpdate,
};
