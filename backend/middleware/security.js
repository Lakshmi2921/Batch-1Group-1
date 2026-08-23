const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const hpp = require('hpp');

const securityMiddleware = (app) => {
  // ── Helmet (HTTP security headers) ──────────────────────────────────────────
  app.use(
    helmet({
      contentSecurityPolicy: false, // Disabled for Swagger UI / demo compatibility
      crossOriginEmbedderPolicy: false,
    })
  );

  // ── CORS ─────────────────────────────────────────────────────────────────────
  const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:3000,http://localhost:5173')
    .split(',')
    .map((o) => o.trim());

  app.use(
    cors({
      origin: (origin, callback) => {
        // In development mode, allow null (local files), localhost, 127.0.0.1, and configured origins
        const isDev = (process.env.NODE_ENV || 'development') === 'development';
        if (!origin || allowedOrigins.includes(origin) || (isDev && (origin.includes('localhost') || origin.includes('127.0.0.1') || origin === 'null'))) {
          callback(null, true);
        } else {
          callback(new Error(`CORS: Origin ${origin} not allowed`));
        }
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    })
  );

  // ── Global Rate Limiting ──────────────────────────────────────────────────────
  // ── Global Rate Limiting ──────────────────────────────────────────────────────
  const isProd = process.env.NODE_ENV === 'production';
  const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: isProd ? parseInt(process.env.RATE_LIMIT_MAX || '200') : 100000,
    message: { success: false, message: 'Too many requests. Please try again later.' },
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use('/api/', globalLimiter);

  // ── Strict auth rate limiter ────────────────────────────────────────────────
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: isProd ? 20 : 10000,
    message: { success: false, message: 'Too many authentication attempts. Please wait 15 minutes.' },
  });
  app.use('/api/auth/', authLimiter);

  // ── MongoDB Injection Sanitization ──────────────────────────────────────────
  app.use(mongoSanitize());

  // ── XSS Protection ──────────────────────────────────────────────────────────
  app.use(xss());

  // ── HTTP Parameter Pollution ─────────────────────────────────────────────────
  app.use(
    hpp({
      whitelist: ['sort', 'fields', 'page', 'limit', 'category', 'brand'],
    })
  );
};

module.exports = securityMiddleware;
