import { ITrip } from './Trip.model';

// Request types
export interface CreateTripInput {
  destination: string;
  days: number;
}

export interface UpdateTripInput {
  destination?: string;
  days?: number;
  status?: 'draft' | 'active' | 'completed';
}

// Response types
export interface TripResponse {
  _id: string;
  destination: string;
  days: number;
  userId: string;
  itinerary?: string;
  itinerarySummary?: string;
  aiGeneratedCount: number;
  lastAiGeneratedAt?: Date;
  status: 'draft' | 'active' | 'completed';
  createdAt: Date;
  updatedAt: Date;
}

// Public trip response (for discovery, hides sensitive data)
export interface PublicTripResponse {
  _id: string;
  destination: string;
  days: number;
  itinerarySummary?: string;
  status: 'draft' | 'active' | 'completed';
  createdAt: Date;
}

// Service layer types
export interface GenerateItineraryResult {
  trip: ITrip;
  tokensUsed: number;
}
