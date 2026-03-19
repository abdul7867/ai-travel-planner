// Unit tests for Trip Service
// WHY: Test business logic in isolation (without real DB or OpenAI)

import * as tripService from '../../trip.service';
import { Trip } from '../../Trip.model';
import * as openAIService from '../../../../shared/services/openai.service';
import * as embeddingService from '../../../../shared/services/embedding/embedding.service';
import { NotFoundError, AuthorizationError, RateLimitError } from '../../../../shared/utils/errors';
import mongoose from 'mongoose';

// Mock dependencies
jest.mock('../../Trip.model');
jest.mock('../../../../shared/services/openai.service');
jest.mock('../../../../shared/services/embedding/embedding.service');

describe('TripService - Unit Tests', () => {
  // Test data
  const mockUserId = new mongoose.Types.ObjectId().toString();
  const mockTripId = new mongoose.Types.ObjectId().toString();
  
  const mockTrip = {
    _id: mockTripId,
    destination: 'Paris',
    days: 3,
    userId: new mongoose.Types.ObjectId(mockUserId),
    status: 'draft',
    aiGeneratedCount: 0,
    save: jest.fn(),
    deleteOne: jest.fn().mockResolvedValue({}),
    toObject: jest.fn().mockReturnThis(),
  };

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  describe('createTrip', () => {
    it('should create a new trip successfully', async () => {
      // Arrange: Set up mock behavior
      const tripData = {
        destination: 'Paris',
        days: 3,
      };
      
      (Trip as any).mockImplementation(() => ({
        ...mockTrip,
        save: jest.fn().mockResolvedValue(mockTrip),
      }));

      // Act: Call the function (userId first, then data)
      const result = await tripService.createTrip(mockUserId, tripData);

      // Assert: Verify results
      expect(result).toBeDefined();
      expect(Trip).toHaveBeenCalledWith({
        destination: tripData.destination,
        days: tripData.days,
        userId: mockUserId,
        status: 'draft',
      });
    });

    it('should set status to draft by default', async () => {
      // Arrange: Verify the Trip constructor receives status: 'draft'
      const tripData = { destination: 'Tokyo', days: 5 };
      
      (Trip as any).mockImplementation(() => ({
        ...mockTrip,
        save: jest.fn().mockResolvedValue(mockTrip),
      }));

      // Act
      await tripService.createTrip(mockUserId, tripData);

      // Assert: Trip always created as draft
      expect(Trip).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'draft' })
      );
    });
  });

  describe('getTripById', () => {
    it('should return trip if user owns it', async () => {
      // Arrange
      (Trip.findById as jest.Mock).mockResolvedValue(mockTrip);

      // Act
      const result = await tripService.getTripById(mockTripId, mockUserId);

      // Assert
      expect(result).toEqual(mockTrip);
      expect(Trip.findById).toHaveBeenCalledWith(mockTripId);
    });

    it('should throw NotFoundError if trip does not exist', async () => {
      // Arrange: findById returns null
      (Trip.findById as jest.Mock).mockResolvedValue(null);

      // Act & Assert
      await expect(
        tripService.getTripById(mockTripId, mockUserId)
      ).rejects.toThrow(NotFoundError);
    });

    it('should throw AuthorizationError if user does not own trip', async () => {
      // Arrange: Trip exists but belongs to different user
      const differentUserId = new mongoose.Types.ObjectId().toString();
      (Trip.findById as jest.Mock).mockResolvedValue(mockTrip);

      // Act & Assert
      await expect(
        tripService.getTripById(mockTripId, differentUserId)
      ).rejects.toThrow(AuthorizationError);
    });
  });

  describe('generateTripItinerary', () => {
    it('should generate itinerary when allowed', async () => {
      // Arrange
      const tripWithCanGenerate = {
        ...mockTrip,
        canGenerateAi: jest.fn().mockReturnValue({ allowed: true }),
        save: jest.fn().mockResolvedValue(mockTrip),
      };
      
      (Trip.findById as jest.Mock).mockResolvedValue(tripWithCanGenerate);
      
      (openAIService.generateItinerary as jest.Mock).mockResolvedValue({
        itinerary: 'Day 1: Eiffel Tower',
        itinerarySummary: 'Paris adventure',
      });
      
      (embeddingService.generateEmbedding as jest.Mock).mockResolvedValue(
        new Array(1024).fill(0.1)
      );

      // Act
      const result = await tripService.generateTripItinerary(mockTripId, mockUserId);

      // Assert
      expect(openAIService.generateItinerary).toHaveBeenCalled();
      expect(embeddingService.generateEmbedding).toHaveBeenCalled();
      expect(tripWithCanGenerate.save).toHaveBeenCalled();
    });

    it('should throw RateLimitError when generation not allowed', async () => {
      // Arrange
      const tripWithRateLimit = {
        ...mockTrip,
        canGenerateAi: jest.fn().mockReturnValue({
          allowed: false,
          reason: 'Rate limit exceeded',
        }),
      };
      
      (Trip.findById as jest.Mock).mockResolvedValue(tripWithRateLimit);

      // Act & Assert
      await expect(
        tripService.generateTripItinerary(mockTripId, mockUserId)
      ).rejects.toThrow(RateLimitError);
      
      // Verify OpenAI was NOT called (rate limit blocked it)
      expect(openAIService.generateItinerary).not.toHaveBeenCalled();
    });
  });

  describe('getUserTrips', () => {
    it('should return all trips for a user', async () => {
      // Arrange
      const mockTrips = [mockTrip, { ...mockTrip, _id: 'trip2' }];
      (Trip.find as jest.Mock).mockReturnValue({
        sort: jest.fn().mockResolvedValue(mockTrips),
      });

      // Act
      const result = await tripService.getUserTrips(mockUserId);

      // Assert
      expect(result).toEqual(mockTrips);
      expect(Trip.find).toHaveBeenCalledWith({ userId: mockUserId });
    });

    it('should return empty array if user has no trips', async () => {
      // Arrange
      (Trip.find as jest.Mock).mockReturnValue({
        sort: jest.fn().mockResolvedValue([]),
      });

      // Act
      const result = await tripService.getUserTrips(mockUserId);

      // Assert
      expect(result).toEqual([]);
    });
  });

  describe('deleteTrip', () => {
    it('should delete trip if user owns it', async () => {
      // Arrange
      const deletableMockTrip = {
        ...mockTrip,
        deleteOne: jest.fn().mockResolvedValue({}),
      };
      (Trip.findById as jest.Mock).mockResolvedValue(deletableMockTrip);

      // Act
      await tripService.deleteTrip(mockTripId, mockUserId);

      // Assert: deleteOne called on the trip document
      expect(deletableMockTrip.deleteOne).toHaveBeenCalled();
    });

    it('should throw AuthorizationError if user does not own trip', async () => {
      // Arrange
      const differentUserId = new mongoose.Types.ObjectId().toString();
      (Trip.findById as jest.Mock).mockResolvedValue(mockTrip);

      // Act & Assert
      await expect(
        tripService.deleteTrip(mockTripId, differentUserId)
      ).rejects.toThrow(AuthorizationError);
      
      // Verify delete was NOT called
      expect(Trip.findByIdAndDelete).not.toHaveBeenCalled();
    });
  });
});
