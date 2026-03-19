// Unit tests for Auth Service
// WHY: Test authentication business logic in isolation

import * as authService from '../../auth.service';
import User from '../../User.model';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

// Mock dependencies
jest.mock('../../User.model');
jest.mock('jsonwebtoken');

describe('AuthService - Unit Tests', () => {
  // Test data
  const mockUserId = new mongoose.Types.ObjectId();
  
  const mockUser = {
    _id: mockUserId,
    name: 'Test User',
    email: 'test@example.com',
    password: 'hashedpassword',
    plan: 'free',
    comparePassword: jest.fn(),
    toString: () => mockUserId.toString(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (jwt.sign as jest.Mock).mockReturnValue('mock-jwt-token');
  });

  // ============================================================
  // generateToken
  // ============================================================
  describe('generateToken', () => {
    it('should generate a JWT token with userId payload', () => {
      // Act
      const token = authService.generateToken(mockUserId.toString());

      // Assert
      expect(token).toBe('mock-jwt-token');
      expect(jwt.sign).toHaveBeenCalledWith(
        { userId: mockUserId.toString() },
        expect.any(String),
        expect.objectContaining({ expiresIn: expect.any(String) })
      );
    });
  });

  // ============================================================
  // registerUser
  // ============================================================
  describe('registerUser', () => {
    it('should register a new user successfully', async () => {
      // Arrange
      (User.findOne as jest.Mock).mockResolvedValue(null); // No existing user
      (User.create as jest.Mock).mockResolvedValue(mockUser);

      const input = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      };

      // Act
      const result = await authService.registerUser(input);

      // Assert
      expect(result).toHaveProperty('token');
      expect(result).toHaveProperty('user');
      expect(result.user.email).toBe('test@example.com');
      expect(User.findOne).toHaveBeenCalledWith({ email: input.email });
      expect(User.create).toHaveBeenCalled();
    });

    it('should throw error if email already exists', async () => {
      // Arrange: User already exists
      (User.findOne as jest.Mock).mockResolvedValue(mockUser);

      const input = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      };

      // Act & Assert
      await expect(authService.registerUser(input)).rejects.toThrow(
        'Email already registered'
      );
      expect(User.create).not.toHaveBeenCalled();
    });
  });

  // ============================================================
  // loginUser
  // ============================================================
  describe('loginUser', () => {
    it('should login successfully with valid credentials', async () => {
      // Arrange
      const userWithPassword = {
        ...mockUser,
        comparePassword: jest.fn().mockResolvedValue(true),
      };
      
      (User.findOne as jest.Mock).mockReturnValue({
        select: jest.fn().mockResolvedValue(userWithPassword),
      });

      const input = {
        email: 'test@example.com',
        password: 'password123',
      };

      // Act
      const result = await authService.loginUser(input);

      // Assert
      expect(result).toHaveProperty('token');
      expect(result).toHaveProperty('user');
      expect(userWithPassword.comparePassword).toHaveBeenCalledWith('password123');
    });

    it('should throw error for non-existent email', async () => {
      // Arrange
      (User.findOne as jest.Mock).mockReturnValue({
        select: jest.fn().mockResolvedValue(null),
      });

      const input = {
        email: 'nonexistent@example.com',
        password: 'password123',
      };

      // Act & Assert
      await expect(authService.loginUser(input)).rejects.toThrow(
        'Invalid email or password'
      );
    });

    it('should throw error for wrong password', async () => {
      // Arrange
      const userWithBadPassword = {
        ...mockUser,
        comparePassword: jest.fn().mockResolvedValue(false), // Wrong password
      };
      
      (User.findOne as jest.Mock).mockReturnValue({
        select: jest.fn().mockResolvedValue(userWithBadPassword),
      });

      const input = {
        email: 'test@example.com',
        password: 'wrongpassword',
      };

      // Act & Assert
      await expect(authService.loginUser(input)).rejects.toThrow(
        'Invalid email or password'
      );
    });

    it('should not reveal whether email exists in error messages', async () => {
      // Arrange: Email doesn't exist
      (User.findOne as jest.Mock).mockReturnValue({
        select: jest.fn().mockResolvedValue(null),
      });

      // Act & Assert
      try {
        await authService.loginUser({
          email: 'nonexistent@example.com',
          password: 'password123',
        });
      } catch (error: any) {
        // Error should be generic (not "email not found")
        expect(error.message).toBe('Invalid email or password');
        expect(error.message).not.toContain('email not found');
        expect(error.message).not.toContain('user not found');
      }
    });
  });
});
