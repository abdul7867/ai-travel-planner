// Unit tests for Search Service
// WHY: Test search business logic in isolation

import * as searchService from '../../search.service';
import { Trip } from '../../../trips/Trip.model';
import * as embeddingService from '../../../../shared/services/embedding/embedding.service';
import { NotFoundError, ValidationError } from '../../../../shared/utils/errors';
import mongoose from 'mongoose';

// Mock dependencies
jest.mock('../../../trips/Trip.model');
jest.mock('../../../../shared/services/embedding/embedding.service');

describe('SearchService - Unit Tests', () => {
  const mockUserId = new mongoose.Types.ObjectId().toString();
  const mockTripId = new mongoose.Types.ObjectId().toString();

  const mockTrip = {
    _id: mockTripId,
    destination: 'Paris',
    days: 3,
    userId: new mongoose.Types.ObjectId(mockUserId),
    itinerary: 'Day 1: Eiffel Tower',
    itinerarySummary: 'Paris adventure',
    embedding: new Array(1024).fill(0.1),
    status: 'active',
    aiGeneratedCount: 1,
    save: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (embeddingService.generateEmbedding as jest.Mock).mockResolvedValue(
      new Array(1024).fill(0.1)
    );
  });

  // ============================================================
  // searchMyTrips
  // ============================================================
  describe('searchMyTrips', () => {
    it('should search user trips with vector search', async () => {
      // Arrange
      const searchResults = [
        { ...mockTrip, score: 0.95 },
        { ...mockTrip, _id: 'trip2', score: 0.85 },
      ];
      (Trip.aggregate as jest.Mock).mockResolvedValue(searchResults);

      // Act
      const results = await searchService.searchMyTrips(mockUserId, 'beach vacation');

      // Assert
      expect(results).toHaveLength(2);
      expect(embeddingService.generateEmbedding).toHaveBeenCalledWith('beach vacation');
      expect(Trip.aggregate).toHaveBeenCalled();
    });

    it('should return empty array when no matches found', async () => {
      // Arrange
      (Trip.aggregate as jest.Mock).mockResolvedValue([]);

      // Act
      const results = await searchService.searchMyTrips(mockUserId, 'mars trip');

      // Assert
      expect(results).toHaveLength(0);
    });
  });

  // ============================================================
  // discoverTrips
  // ============================================================
  describe('discoverTrips', () => {
    it('should discover public trips without userId filter', async () => {
      // Arrange
      const publicResults = [
        { destination: 'Tokyo', score: 0.9 },
        { destination: 'London', score: 0.8 },
      ];
      (Trip.aggregate as jest.Mock).mockResolvedValue(publicResults);

      // Act
      const results = await searchService.discoverTrips('city break');

      // Assert
      expect(results).toHaveLength(2);
      expect(embeddingService.generateEmbedding).toHaveBeenCalledWith('city break');
    });
  });

  // ============================================================
  // copyTrip
  // ============================================================
  describe('copyTrip', () => {
    it('should copy a public trip successfully', async () => {
      // Arrange
      const otherUserId = new mongoose.Types.ObjectId().toString();
      const originalTrip = {
        ...mockTrip,
        userId: new mongoose.Types.ObjectId(otherUserId), // Different owner
        status: 'active',
      };

      (Trip.findById as jest.Mock).mockResolvedValue(originalTrip);
      
      // Mock Trip constructor for copied trip
      const savedCopy = {
        _id: new mongoose.Types.ObjectId().toString(),
        destination: 'Paris',
        status: 'draft',
        save: jest.fn().mockResolvedValue(true),
      };
      (Trip as any).mockImplementation(() => savedCopy);

      // Act
      const result = await searchService.copyTrip(mockTripId, mockUserId);

      // Assert
      expect(result).toHaveProperty('originalTrip');
      expect(result).toHaveProperty('copiedTrip');
      expect(result.copiedTrip.status).toBe('draft');
    });

    it('should throw NotFoundError if trip does not exist', async () => {
      // Arrange
      (Trip.findById as jest.Mock).mockResolvedValue(null);

      // Act & Assert
      await expect(
        searchService.copyTrip(mockTripId, mockUserId)
      ).rejects.toThrow(NotFoundError);
    });

    it('should throw ValidationError for draft trips', async () => {
      // Arrange
      const draftTrip = { ...mockTrip, status: 'draft' };
      (Trip.findById as jest.Mock).mockResolvedValue(draftTrip);

      // Act & Assert
      await expect(
        searchService.copyTrip(mockTripId, mockUserId)
      ).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError when copying own trip', async () => {
      // Arrange: Trip belongs to the same user
      const ownTrip = {
        ...mockTrip,
        userId: { toString: () => mockUserId },
        status: 'active',
      };
      (Trip.findById as jest.Mock).mockResolvedValue(ownTrip);

      // Act & Assert
      await expect(
        searchService.copyTrip(mockTripId, mockUserId)
      ).rejects.toThrow(ValidationError);
    });
  });
});
