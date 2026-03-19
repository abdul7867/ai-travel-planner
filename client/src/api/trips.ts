import api from './client';
import type { Trip, CreateTripInput, UpdateTripInput, ApiResponse, JobStatus } from '@/types';

export const tripsApi = {
  getAll: async (): Promise<Trip[]> => {
    const { data } = await api.get<ApiResponse<Trip[]>>('/trips');
    return data.data;
  },

  getById: async (id: string): Promise<Trip> => {
    const { data } = await api.get<ApiResponse<Trip>>(`/trips/${id}`);
    return data.data;
  },

  create: async (payload: CreateTripInput): Promise<Trip> => {
    const { data } = await api.post<ApiResponse<Trip>>('/trips', payload);
    return data.data;
  },

  update: async (id: string, payload: UpdateTripInput): Promise<Trip> => {
    const { data } = await api.put<ApiResponse<Trip>>(`/trips/${id}`, payload);
    return data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/trips/${id}`);
  },

  generateItinerary: async (id: string): Promise<{ jobId: string; statusUrl: string }> => {
    const { data } = await api.post<{ success: boolean; message: string; jobId: string; statusUrl: string }>(
      `/trips/${id}/generate`
    );
    return { jobId: data.jobId, statusUrl: data.statusUrl };
  },

  checkJobStatus: async (tripId: string, jobId: string): Promise<JobStatus> => {
    const { data } = await api.get<ApiResponse<JobStatus>>(`/trips/${tripId}/status/${jobId}`);
    return data.data;
  },
};
