import api from './client';
import type { SearchResult, ApiResponse } from '@/types';

export const searchApi = {
  searchMyTrips: async (query: string, limit: number = 5): Promise<SearchResult[]> => {
    const { data } = await api.get<ApiResponse<SearchResult[]>>('/search/my-trips', {
      params: { q: query, limit },
    });
    return data.data;
  },

  discoverTrips: async (query: string, limit: number = 10): Promise<SearchResult[]> => {
    const { data } = await api.get<ApiResponse<SearchResult[]>>('/search/discover', {
      params: { q: query, limit },
    });
    return data.data;
  },

  copyTrip: async (tripId: string): Promise<any> => {
    const { data } = await api.post<ApiResponse<any>>(`/search/copy/${tripId}`);
    return data.data;
  },
};
