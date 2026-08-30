const express = require('express');
const http = require('http');
const path = require('path');
const dotenv = require('dotenv');
const morgan = require('morgan');
const compression = require('compression');
const swaggerUi = require('swagger-ui-express');

// Load env vars
dotenv.config();

const connectDB = async () => {
  try {
    const connect = require('./config/db');
    await connect();
  } catch (error) {
    console.error('Database connection failed. Continuing server launch for mocking/testing.');
  }
};

const swaggerSpec = require('./swagger');
const securityMiddleware = require('./middleware/security');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const { initSocket } = require('./services/socketService');

// Import routes
const authRoutes = require('./routes/authRoutes');
const vendorRoutes = require('./routes/vendorRoutes');
const productRoutes = require('./routes/productRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const orderRoutes = require('./routes/orderRoutes');
const forecastRoutes = require('./routes/forecastRoutes');
const customerRoutes = require('./routes/customerRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');
const reportRoutes = require('./routes/reportRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const adminRoutes = require('./routes/adminRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const supportRoutes = require('./routes/supportRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const biRoutes = require('./routes/biRoutes');
const walletRoutes = require('./routes/walletRoutes');

// Initialize app
const app = express();
const server = http.createServer(app);

// Initialize Socket.io
initSocket(server);

// Request parsing & compression
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(compression());

// Serve uploaded product images as static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Logger
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Security headers & CORS
securityMiddleware(app);

// Mount API Docs (Swagger UI)
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Serve Executive BI Dashboard & Service Launcher HTML directly
app.get('/launcher', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'launcher.html'));
});
app.get('/bi', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'bi_dashboard.html'));
});
app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'bi_dashboard.html'));
});

// Base status route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'ShopSense API Server is fully operational',
    timestamp: new Date(),
    uptime: process.uptime(),
  });
});

// Payment configuration — returns only public Razorpay key_id, never the secret
app.get('/api/config/payment', (req, res) => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  if (!keyId || keyId.includes('REPLACE_WITH')) {
    return res.status(503).json({
      success: false,
      message: 'Payment gateway is not configured. Please set RAZORPAY_KEY_ID in .env',
      configured: false,
    });
  }
  res.status(200).json({
    success: true,
    data: { key_id: keyId, currency: 'INR', configured: true },
  });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/products', productRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/forecast', forecastRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/support', supportRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/bi', biRoutes);
app.use('/api/wallet', walletRoutes);


// Error handling
app.use(notFound);
app.use(errorHandler);

// Connect to Database & Start Server if run directly (not in test mode)
const PORT = process.env.PORT || 5000;
if (process.env.NODE_ENV !== 'test' || require.main === module) {
  connectDB().then(() => {
    server.listen(PORT, () => {
      console.log(`🚀 ShopSense backend server running on port ${PORT} in ${process.env.NODE_ENV} mode`);
      console.log(`📄 API Documentation available at http://localhost:${PORT}/api-docs`);
    });
  });
}

module.exports = app; // For integration testing
