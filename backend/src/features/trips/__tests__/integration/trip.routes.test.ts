// Integration tests for Trip API endpoints
// WHY: Test full request-response cycle (not just isolated functions)

import request from 'supertest';
import express from 'express';
import mongoose from 'mongoose';
import app from '../../../../app';
import { Trip } from '../../Trip.model';
import User from '../../../auth/User.model';
import jwt from 'jsonwebtoken';
import { env } from '../../../../shared/config/env';

// Mock OpenAI service (itinerary generation only)
jest.mock('../../../../shared/services/openai.service', () => ({
  generateItinerary: jest.fn().mockResolvedValue({
    itinerary: 'Day 1: Eiffel Tower\nDay 2: Louvre Museum',
    itinerarySummary: 'Paris 2-day adventure',
  }),
  openAIService: {
    generateItinerary: jest.fn().mockResolvedValue({
      itinerary: 'Day 1: Eiffel Tower\nDay 2: Louvre Museum',
      itinerarySummary: 'Paris 2-day adventure',
    }),
    generateEmbedding: jest.fn().mockResolvedValue(new Array(1024).fill(0.1)),
  },
}));

// Mock embedding service (vector embeddings — HuggingFace by default)
jest.mock('../../../../shared/services/embedding/embedding.service', () => ({
  generateEmbedding: jest.fn().mockResolvedValue(new Array(1024).fill(0.1)),
  getEmbeddingDimensions: jest.fn().mockReturnValue(1024),
  getProviderName: jest.fn().mockReturnValue('huggingface'),
}));

describe('Trip API - Integration Tests', () => {
  let authToken: string;
  let userId: mongoose.Types.ObjectId;

  beforeAll(async () => {
    // Connect to test database
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-travel-test');
    }
  });

  beforeEach(async () => {
    // Clear database before each test
    await Trip.deleteMany({});
    await User.deleteMany({});

    // Create test user
    const user = await User.create({
      name: 'Test User',
      email: 'test@example.com',
      password: 'hashedpassword123',
    });
    userId = user._id as mongoose.Types.ObjectId;

    // Generate JWT token for authentication
    authToken = jwt.sign({ id: userId.toString() }, env.JWT_SECRET, {
      expiresIn: '7d',
    });
  });

  afterAll(async () => {
    // Cleanup: Close database connection
    await mongoose.connection.close();
  });

  describe('POST /api/trips', () => {
    it('should create a new trip when authenticated', async () => {
      // Arrange
      const tripData = {
        destination: 'Tokyo',
        days: 5,
      };

      // Act
      const response = await request(app)
        .post('/api/trips')
        .set('Authorization', `Bearer ${authToken}`)
        .send(tripData);

      // Assert
      expect(response.status).toBe(201);
      expect(response.body.data).toHaveProperty('_id');
      expect(response.body.data.destination).toBe('Tokyo');
      expect(response.body.data.days).toBe(5);
      expect(response.body.data.userId).toBe(userId.toString());
    });

    it('should return 401 when not authenticated', async () => {
      // Act
      const response = await request(app)
        .post('/api/trips')
        .send({ destination: 'Paris', days: 3 });

      // Assert
      expect(response.status).toBe(401);
    });

    it('should return 400 for invalid input', async () => {
      // Act: Missing required field (days)
      const response = await request(app)
        .post('/api/trips')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ destination: 'Paris' }); // Missing days

      // Assert
      expect(response.status).toBe(400);
    });
  });

  describe('GET /api/trips', () => {
    it('should return all trips for authenticated user', async () => {
      // Arrange: Create 2 trips for user
      await Trip.create([
        { destination: 'Paris', days: 3, userId },
        { destination: 'London', days: 2, userId },
      ]);

      // Act
      const response = await request(app)
        .get('/api/trips')
        .set('Authorization', `Bearer ${authToken}`);

      // Assert
      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(2);
      expect(response.body.data[0].destination).toBeDefined();
    });

    it('should return empty array if user has no trips', async () => {
      // Act
      const response = await request(app)
        .get('/api/trips')
        .set('Authorization', `Bearer ${authToken}`);

      // Assert
      expect(response.status).toBe(200);
      expect(response.body.data).toEqual([]);
    });
  });

  describe('GET /api/trips/:id', () => {
    it('should return trip if user owns it', async () => {
      // Arrange
      const trip = await Trip.create({
        destination: 'Paris',
        days: 3,
        userId,
      });

      // Act
      const response = await request(app)
        .get(`/api/trips/${trip._id}`)
        .set('Authorization', `Bearer ${authToken}`);

      // Assert
      expect(response.status).toBe(200);
      expect(response.body.data.destination).toBe('Paris');
    });

    it('should return 404 if trip does not exist', async () => {
      // Act: Use valid ObjectId that doesn't exist
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app)
        .get(`/api/trips/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`);

      // Assert
      expect(response.status).toBe(404);
    });

    it('should return 403 if user does not own trip', async () => {
      // Arrange: Create another user and their trip
      const otherUser = await User.create({
        name: 'Other User',
        email: 'other@example.com',
        password: 'password123',
      });
      
      const otherTrip = await Trip.create({
        destination: 'Berlin',
        days: 4,
        userId: otherUser._id,
      });

      // Act: Try to access other user's trip
      const response = await request(app)
        .get(`/api/trips/${otherTrip._id}`)
        .set('Authorization', `Bearer ${authToken}`);

      // Assert
      expect(response.status).toBe(403);
    });
  });

  describe('DELETE /api/trips/:id', () => {
    it('should delete trip if user owns it', async () => {
      // Arrange
      const trip = await Trip.create({
        destination: 'Paris',
        days: 3,
        userId,
      });

      // Act
      const response = await request(app)
        .delete(`/api/trips/${trip._id}`)
        .set('Authorization', `Bearer ${authToken}`);

      // Assert
      expect(response.status).toBe(200);
      
      // Verify trip is actually deleted
      const deletedTrip = await Trip.findById(trip._id);
      expect(deletedTrip).toBeNull();
    });

    it('should return 403 if user does not own trip', async () => {
      // Arrange
      const otherUser = await User.create({
        name: 'Other User',
        email: 'other@example.com',
        password: 'password123',
      });
      
      const otherTrip = await Trip.create({
        destination: 'Berlin',
        days: 4,
        userId: otherUser._id,
      });

      // Act
      const response = await request(app)
        .delete(`/api/trips/${otherTrip._id}`)
        .set('Authorization', `Bearer ${authToken}`);

      // Assert
      expect(response.status).toBe(403);
      
      // Verify trip still exists
      const trip = await Trip.findById(otherTrip._id);
      expect(trip).not.toBeNull();
    });
  });

  describe('POST /api/trips/:id/generate', () => {
    it('should generate AI itinerary successfully', async () => {
      // Arrange
      const trip = await Trip.create({
        destination: 'Paris',
        days: 3,
        userId,
        aiGeneratedCount: 0,
      });

      // Act
      const response = await request(app)
        .post(`/api/trips/${trip._id}/generate`)
        .set('Authorization', `Bearer ${authToken}`);

      // Assert
      expect(response.status).toBe(200);
      expect(response.body.data.itinerary).toBeDefined();
      expect(response.body.data.embedding).toHaveLength(1024);
      expect(response.body.data.aiGeneratedCount).toBe(1);
    });

    it('should return 429 when rate limit exceeded', async () => {
      // Arrange: Trip already has 5 generations
      const trip = await Trip.create({
        destination: 'Paris',
        days: 3,
        userId,
        aiGeneratedCount: 5, // Max limit
      });

      // Act
      const response = await request(app)
        .post(`/api/trips/${trip._id}/generate`)
        .set('Authorization', `Bearer ${authToken}`);

      // Assert
      expect(response.status).toBe(429);
    });
  });
});
