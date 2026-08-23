const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

describe('JWT Auth Verification Unit Tests', () => {
  let token;
  const secret = 'supersecretkey123';
  const payload = { id: 'user123', role: 'vendor', userType: 'vendor' };

  beforeAll(() => {
    process.env.JWT_SECRET = secret;
    process.env.JWT_EXPIRE = '1h';
  });

  it('should generate a valid JWT token', () => {
    token = jwt.sign(payload, secret, { expiresIn: '1h' });
    expect(token).toBeDefined();
    expect(typeof token).toBe('string');
  });

  it('should verify the JWT token and return correct payload attributes', () => {
    const verified = jwt.verify(token, secret);
    expect(verified.id).toBe(payload.id);
    expect(verified.role).toBe(payload.role);
    expect(verified.userType).toBe(payload.userType);
  });
});
