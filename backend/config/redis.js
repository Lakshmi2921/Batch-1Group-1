// In-memory cache service (Redis-compatible interface)
// Swap with real Redis client when Redis is available

class CacheStore {
  constructor() {
    this.store = new Map();
    this.ttls = new Map();
  }

  async get(key) {
    if (this.ttls.has(key) && Date.now() > this.ttls.get(key)) {
      this.store.delete(key);
      this.ttls.delete(key);
      return null;
    }
    const value = this.store.get(key);
    return value ? JSON.parse(value) : null;
  }

  async set(key, value, ttlSeconds = 3600) {
    this.store.set(key, JSON.stringify(value));
    this.ttls.set(key, Date.now() + ttlSeconds * 1000);
  }

  async del(key) {
    this.store.delete(key);
    this.ttls.delete(key);
  }

  async flush() {
    this.store.clear();
    this.ttls.clear();
  }

  async keys(pattern) {
    const allKeys = Array.from(this.store.keys());
    if (!pattern || pattern === '*') return allKeys;
    const regex = new RegExp(pattern.replace(/\*/g, '.*'));
    return allKeys.filter((k) => regex.test(k));
  }
}

const cache = new CacheStore();

module.exports = cache;
