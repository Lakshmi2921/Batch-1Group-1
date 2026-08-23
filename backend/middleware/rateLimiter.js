const rateLimit = require('express-rate-limit');

const isProd = process.env.NODE_ENV === 'production';

// General API rate limiter
const apiLimiter = isProd ? rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Too many requests from this IP, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
}) : (req, res, next) => next();

// Strict limiter for auth routes
const authLimiter = isProd ? rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many authentication attempts. Please try again after 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
}) : (req, res, next) => next();

// Limiter for data-heavy routes (reports, exports)
const heavyLimiter = isProd ? rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many export/report requests. Please try again later.' },
}) : (req, res, next) => next();

module.exports = { apiLimiter, authLimiter, heavyLimiter };
