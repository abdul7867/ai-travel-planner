// Shared TypeScript types matching backend API contracts

export interface User {
  id: string;
  name: string;
  email: string;
  plan: 'free' | 'premium' | 'enterprise';
}

export interface AuthResponse {
  success: boolean;
  data: {
    user: User;
  };
}

export interface Trip {
  _id: string;
  destination: string;
  days: number;
  userId: string;
  itinerary?: string;
  itinerarySummary?: string;
  aiGeneratedCount: number;
  lastAiGeneratedAt?: string;
  status: 'draft' | 'active' | 'completed';
  createdAt: string;
  updatedAt: string;
}

export interface CreateTripInput {
  destination: string;
  days: number;
}

export interface UpdateTripInput {
  destination?: string;
  days?: number;
  status?: 'draft' | 'active' | 'completed';
}

export interface SearchResult {
  _id: string;
  destination: string;
  days: number;
  itinerarySummary?: string;
  status: 'draft' | 'active' | 'completed';
  score: number;
  createdAt: string;
}

export interface JobStatus {
  id: string;
  state: 'waiting' | 'active' | 'completed' | 'failed';
  progress: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  count?: number;
}

export interface ApiError {
  success: false;
  message: string;
  type?: string;
}
