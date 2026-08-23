/**
 * cacheService.js
 * Wraps the in-memory CacheStore (config/redis.js) with helper functions.
 * Drop-in Redis replacement when REDIS_URL is set.
 */
const cache = require('../config/redis');

const getCache = async (key) => {
  try {
    return await cache.get(key);
  } catch (err) {
    console.error(`Cache get error [${key}]:`, err.message);
    return null;
  }
};

const setCache = async (key, data, ttlSeconds = 3600) => {
  try {
    await cache.set(key, data, ttlSeconds);
    return true;
  } catch (err) {
    console.error(`Cache set error [${key}]:`, err.message);
    return false;
  }
};

const deleteCache = async (key) => {
  try {
    await cache.del(key);
    return true;
  } catch (err) {
    console.error(`Cache delete error [${key}]:`, err.message);
    return false;
  }
};

const clearCache = async (pattern = null) => {
  try {
    if (pattern) {
      const keys = await cache.keys(pattern);
      await Promise.all(keys.map((k) => cache.del(k)));
    } else {
      await cache.flush();
    }
    return true;
  } catch (err) {
    console.error('Cache clear error:', err.message);
    return false;
  }
};

/**
 * Express middleware for automatic response caching.
 * @param {number} ttl - TTL in seconds (default: 1 hour)
 */
const cacheMiddleware = (ttl = 3600) => {
  return async (req, res, next) => {
    const key = `route:${req.method}:${req.originalUrl}:${req.userId || 'anon'}`;
    const cached = await getCache(key);
    if (cached) {
      return res.status(200).json({ ...cached, _fromCache: true });
    }
    const originalJson = res.json.bind(res);
    res.json = async (body) => {
      if (res.statusCode === 200) {
        await setCache(key, body, ttl);
      }
      return originalJson(body);
    };
    next();
  };
};

module.exports = {
  getCache,
  setCache,
  deleteCache,
  clearCache,
  cacheMiddleware,
};
