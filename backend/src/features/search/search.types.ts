// Request types
export interface SearchQuery {
  query: string; // Natural language search query
  limit?: number; // Max results to return
}

// Response types
export interface SearchResult {
  _id: string;
  destination: string;
  days: number;
  itinerarySummary?: string;
  status: 'draft' | 'active' | 'completed';
  score: number; // Similarity score (0-1, higher = more similar)
  createdAt: Date;
}

// Private search includes userId (for "my trips")
export interface PrivateSearchResult extends SearchResult {
  userId: string;
  itinerary?: string;
  aiGeneratedCount: number;
}

// Public search hides userId (for discovery/inspiration)
export interface PublicSearchResult extends SearchResult {
  // userId intentionally excluded for privacy
}

// Copy trip input
export interface CopyTripInput {
  tripId: string; // Trip to copy from
}

export interface CopyTripResponse {
  originalTrip: {
    _id: string;
    destination: string;
  };
  copiedTrip: {
    _id: string;
    destination: string;
    status: 'draft';
  };
  message: string;
}
