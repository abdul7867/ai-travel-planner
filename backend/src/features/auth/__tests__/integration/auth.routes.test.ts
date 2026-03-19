// Integration tests for Auth API endpoints
// WHY: Test full request-response cycle for authentication
// WHY: Token is now sent via httpOnly cookie (not in response body)

import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../../../app';
import User from '../../User.model';

describe('Auth API - Integration Tests', () => {
  beforeAll(async () => {
    // Connect to test database
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(
        process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-travel-test'
      );
    }
  });

  beforeEach(async () => {
    // Clear users before each test
    await User.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  // Helper: Extract cookie from response
  const extractTokenCookie = (res: request.Response): string => {
    const cookies = res.headers['set-cookie'];
    if (!cookies) return '';
    const cookieArray = Array.isArray(cookies) ? cookies : [cookies];
    const tokenCookie = cookieArray.find((c: string) => c.startsWith('token='));
    return tokenCookie || '';
  };

  // ============================================================
  // POST /api/auth/register
  // ============================================================
  describe('POST /api/auth/register', () => {
    const validUser = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
    };

    it('should register a new user successfully', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send(validUser);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      // WHY: Token is now in httpOnly cookie, NOT in response body
      const tokenCookie = extractTokenCookie(response);
      expect(tokenCookie).toBeTruthy();
      expect(tokenCookie).toContain('HttpOnly');
      // User data is inside response.body.data
      expect(response.body.data.user).toHaveProperty('id');
      expect(response.body.data.user.email).toBe('test@example.com');
      expect(response.body.data.user.name).toBe('Test User');
      // Password should NOT be in response
      expect(response.body.data.user.password).toBeUndefined();
      // Token should NOT be in response body
      expect(response.body.data.token).toBeUndefined();
    });

    it('should fail with duplicate email', async () => {
      // Register first user
      await request(app).post('/api/auth/register').send(validUser);

      // Try to register with same email
      const response = await request(app)
        .post('/api/auth/register')
        .send(validUser);

      // Should fail (email already exists)
      expect(response.status).toBeGreaterThanOrEqual(400);
    });

    it('should fail with invalid email format', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({ ...validUser, email: 'not-an-email' });

      expect(response.status).toBe(400);
    });

    it('should fail with short password', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({ ...validUser, password: '12345' }); // Too short

      expect(response.status).toBe(400);
    });

    it('should fail with missing required fields', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({ email: 'test@example.com' }); // Missing name and password

      expect(response.status).toBe(400);
    });
  });

  // ============================================================
  // POST /api/auth/login
  // ============================================================
  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      // Create a user to login with
      await request(app).post('/api/auth/register').send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      });
    });

    it('should login with valid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({ email: 'test@example.com', password: 'password123' });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      // WHY: Token is in httpOnly cookie
      const tokenCookie = extractTokenCookie(response);
      expect(tokenCookie).toBeTruthy();
      expect(tokenCookie).toContain('HttpOnly');
      expect(response.body.data.user.email).toBe('test@example.com');
      // Token should NOT be in response body
      expect(response.body.data.token).toBeUndefined();
    });

    it('should fail with wrong password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({ email: 'test@example.com', password: 'wrongpassword' });

      expect(response.status).toBeGreaterThanOrEqual(400);
    });

    it('should fail with non-existent email', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({ email: 'nobody@example.com', password: 'password123' });

      expect(response.status).toBeGreaterThanOrEqual(400);
    });

    it('should set an httpOnly cookie with a valid JWT token', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({ email: 'test@example.com', password: 'password123' });

      // WHY: Token is in Set-Cookie header as httpOnly cookie
      const tokenCookie = extractTokenCookie(response);
      expect(tokenCookie).toBeTruthy();
      expect(tokenCookie).toContain('HttpOnly');
      // Extract the JWT value from the cookie
      const tokenValue = tokenCookie.split(';')[0].replace('token=', '');
      expect(tokenValue.split('.')).toHaveLength(3); // JWT has 3 parts
    });
  });

  // ============================================================
  // POST /api/auth/logout
  // ============================================================
  describe('POST /api/auth/logout', () => {
    it('should clear the auth cookie', async () => {
      const response = await request(app)
        .post('/api/auth/logout');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      // WHY: The cookie should be cleared (set to empty/expired)
      const cookies = response.headers['set-cookie'];
      expect(cookies).toBeDefined();
    });
  });

  // ============================================================
  // GET /api/auth/me
  // ============================================================
  describe('GET /api/auth/me', () => {
    let authCookie: string;

    beforeEach(async () => {
      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test User',
          email: 'test@example.com',
          password: 'password123',
        });
      // WHY: Extract the cookie to use in subsequent requests
      const cookies = registerResponse.headers['set-cookie'];
      authCookie = Array.isArray(cookies) ? cookies[0] : cookies;
    });

    it('should return current user when authenticated via cookie', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Cookie', authCookie);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.email).toBe('test@example.com');
    });

    it('should return current user when authenticated via Bearer header', async () => {
      // WHY: Fallback to Authorization header still works (for API clients)
      // Extract JWT from cookie
      const tokenValue = authCookie.split(';')[0].replace('token=', '');

      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${tokenValue}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.email).toBe('test@example.com');
    });

    it('should return 401 without auth token', async () => {
      const response = await request(app).get('/api/auth/me');

      expect(response.status).toBe(401);
    });

    it('should return 401 with invalid token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid-token-here');

      expect(response.status).toBe(401);
    });
  });
});
