// Mock for Embedding Service + OpenAI Service
// WHY: Tests should not call real APIs (costs money, slow, unreliable)
// NOTE: Mocks BOTH the old openai.service AND the new embedding service

// Mock implementation that returns fake data
export const mockOpenAIService = {
  generateItinerary: jest.fn().mockResolvedValue({
    itinerary: 'Day 1: Visit Eiffel Tower\nDay 2: Louvre Museum\nDay 3: Notre-Dame',
    itinerarySummary: '3-day Paris adventure with iconic landmarks'
  }),

  generateEmbedding: jest.fn().mockResolvedValue(
    // Return fake 1024-dimension embedding (HuggingFace default)
    // WHY: HuggingFace BAAI/bge-large-en-v1.5 returns 1024 dimensions
    new Array(1024).fill(0.1)
  ),

  // Helper to make generateItinerary fail (for error testing)
  mockGenerateItineraryError: (error: Error) => {
    mockOpenAIService.generateItinerary.mockRejectedValueOnce(error);
  },

  // Helper to make generateEmbedding fail (for error testing)
  mockGenerateEmbeddingError: (error: Error) => {
    mockOpenAIService.generateEmbedding.mockRejectedValueOnce(error);
  },

  // Reset all mocks between tests
  reset: () => {
    mockOpenAIService.generateItinerary.mockClear();
    mockOpenAIService.generateEmbedding.mockClear();
  }
};

// WHY: Mock the OLD openai.service path (for generateItinerary only)
jest.mock('../../../shared/services/openai.service', () => ({
  generateItinerary: mockOpenAIService.generateItinerary,
  // Legacy: Keep these for backwards compatibility with existing test imports
  OpenAIService: jest.fn().mockImplementation(() => mockOpenAIService),
  openAIService: mockOpenAIService
}));

// WHY: Mock the NEW embedding service (for generateEmbedding)
jest.mock('../../../shared/services/embedding/embedding.service', () => ({
  generateEmbedding: mockOpenAIService.generateEmbedding,
  getEmbeddingDimensions: jest.fn().mockReturnValue(1024),
  getProviderName: jest.fn().mockReturnValue('huggingface'),
  hasFallback: jest.fn().mockReturnValue(false),
}));

export default mockOpenAIService;
