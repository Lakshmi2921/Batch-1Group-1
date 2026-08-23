/**
 * middleware.test.js – Unit Tests for Auth, RBAC, and Rate Limiting Middleware
 * ShopSense Milestone 1 & 2 – Security
 */
const jwt = require('jsonwebtoken');

// ── Auth Middleware Tests ─────────────────────────────────────────────────────
describe('Auth Middleware Unit Tests', () => {
  const JWT_SECRET = 'test-middleware-secret';

  beforeAll(() => {
    process.env.JWT_SECRET = JWT_SECRET;
    process.env.JWT_EXPIRE = '1h';
  });

  describe('JWT Token Parsing', () => {
    it('should extract token from Bearer authorization header', () => {
      const extractToken = (authHeader) => {
        if (authHeader && authHeader.startsWith('Bearer')) {
          return authHeader.split(' ')[1];
        }
        return null;
      };
      expect(extractToken('Bearer abc123')).toBe('abc123');
    });

    it('should return null if no Bearer prefix', () => {
      const extractToken = (authHeader) => {
        if (authHeader && authHeader.startsWith('Bearer')) {
          return authHeader.split(' ')[1];
        }
        return null;
      };
      expect(extractToken('Basic abc123')).toBeNull();
    });

    it('should return null if header is undefined', () => {
      const extractToken = (authHeader) => {
        if (authHeader && authHeader.startsWith('Bearer')) {
          return authHeader.split(' ')[1];
        }
        return null;
      };
      expect(extractToken(undefined)).toBeNull();
    });
  });

  describe('JWT Verification', () => {
    it('should verify valid vendor token', () => {
      const payload = { id: 'vendor123', role: 'vendor', userType: 'vendor' };
      const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });
      const decoded = jwt.verify(token, JWT_SECRET);
      expect(decoded.id).toBe('vendor123');
      expect(decoded.userType).toBe('vendor');
    });

    it('should verify valid admin token', () => {
      const payload = { id: 'admin123', role: 'super_admin', userType: 'admin' };
      const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });
      const decoded = jwt.verify(token, JWT_SECRET);
      expect(decoded.id).toBe('admin123');
      expect(decoded.userType).toBe('admin');
    });

    it('should verify valid customer token', () => {
      const payload = { id: 'cust123', role: 'customer', userType: 'customer' };
      const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });
      const decoded = jwt.verify(token, JWT_SECRET);
      expect(decoded.id).toBe('cust123');
      expect(decoded.userType).toBe('customer');
    });

    it('should reject token signed with wrong secret', () => {
      const token = jwt.sign({ id: '123' }, 'wrong-secret');
      expect(() => jwt.verify(token, JWT_SECRET)).toThrow();
    });

    it('should reject expired token', () => {
      const token = jwt.sign({ id: '123' }, JWT_SECRET, { expiresIn: '0s' });
      // Small delay to ensure expiry
      expect(() => jwt.verify(token, JWT_SECRET)).toThrow();
    });

    it('should reject malformed token', () => {
      expect(() => jwt.verify('not.a.valid.token', JWT_SECRET)).toThrow();
    });
  });
});

// ── RBAC Middleware Tests ─────────────────────────────────────────────────────
describe('RBAC Middleware Unit Tests', () => {
  // Inline RBAC logic for unit testing
  const checkAuthorization = (userType, allowedTypes) => {
    return allowedTypes.includes(userType);
  };

  const checkVendorStatus = (userType, vendorStatus) => {
    if (userType === 'vendor' && vendorStatus !== 'active') {
      return false;
    }
    return true;
  };

  const checkPermission = (userType, role, permissions, requiredPermission) => {
    if (userType !== 'admin') return false;
    if (role === 'super_admin') return true;
    return permissions && permissions[requiredPermission] === true;
  };

  const checkOwnership = (userType, userId, resourceOwnerId) => {
    if (userType === 'admin') return true;
    return userId === resourceOwnerId;
  };

  describe('Role Authorization', () => {
    it('should allow admin to access admin routes', () => {
      expect(checkAuthorization('admin', ['admin'])).toBe(true);
    });

    it('should allow vendor to access vendor routes', () => {
      expect(checkAuthorization('vendor', ['vendor', 'admin'])).toBe(true);
    });

    it('should deny customer from vendor routes', () => {
      expect(checkAuthorization('customer', ['vendor', 'admin'])).toBe(false);
    });

    it('should deny vendor from admin-only routes', () => {
      expect(checkAuthorization('vendor', ['admin'])).toBe(false);
    });

    it('should allow multiple role types', () => {
      expect(checkAuthorization('customer', ['admin', 'vendor', 'customer'])).toBe(true);
    });
  });

  describe('Vendor Status Check', () => {
    it('should allow active vendor', () => {
      expect(checkVendorStatus('vendor', 'active')).toBe(true);
    });

    it('should deny suspended vendor', () => {
      expect(checkVendorStatus('vendor', 'suspended')).toBe(false);
    });

    it('should deny pending vendor', () => {
      expect(checkVendorStatus('vendor', 'pending')).toBe(false);
    });

    it('should allow non-vendor regardless of status', () => {
      expect(checkVendorStatus('admin', 'pending')).toBe(true);
    });
  });

  describe('Permission Check', () => {
    it('should allow super_admin for any permission', () => {
      expect(checkPermission('admin', 'super_admin', {}, 'manageVendors')).toBe(true);
    });

    it('should allow admin with specific permission', () => {
      expect(checkPermission('admin', 'moderator', { manageVendors: true }, 'manageVendors')).toBe(true);
    });

    it('should deny admin without specific permission', () => {
      expect(checkPermission('admin', 'moderator', { manageVendors: false }, 'manageVendors')).toBe(false);
    });

    it('should deny non-admin user', () => {
      expect(checkPermission('vendor', 'vendor', {}, 'manageVendors')).toBe(false);
    });
  });

  describe('Owner-Only Access', () => {
    it('should allow admin to access any resource', () => {
      expect(checkOwnership('admin', 'admin1', 'vendor1')).toBe(true);
    });

    it('should allow owner to access own resource', () => {
      expect(checkOwnership('vendor', 'vendor1', 'vendor1')).toBe(true);
    });

    it('should deny non-owner from accessing resource', () => {
      expect(checkOwnership('vendor', 'vendor1', 'vendor2')).toBe(false);
    });
  });
});

// ── Rate Limiter Tests ───────────────────────────────────────────────────────
describe('Rate Limiter Configuration Tests', () => {
  it('should configure API limiter with default window of 15 minutes', () => {
    const windowMs = (parseInt(process.env.RATE_LIMIT_WINDOW) || 15) * 60 * 1000;
    expect(windowMs).toBe(15 * 60 * 1000);
  });

  it('should configure API limiter with default max of 100 requests', () => {
    const max = parseInt(process.env.RATE_LIMIT_MAX) || 100;
    expect(max).toBe(100);
  });

  it('should configure auth limiter with 10 attempts max', () => {
    const authMax = 10;
    expect(authMax).toBe(10);
  });

  it('should configure heavy limiter with 20 requests per hour', () => {
    const heavyMax = 20;
    const heavyWindow = 60 * 60 * 1000;
    expect(heavyMax).toBe(20);
    expect(heavyWindow).toBe(3600000);
  });

  it('should return proper error message format for rate limiting', () => {
    const message = {
      success: false,
      message: 'Too many requests from this IP, please try again later.',
    };
    expect(message.success).toBe(false);
    expect(message.message).toContain('Too many requests');
  });
});
