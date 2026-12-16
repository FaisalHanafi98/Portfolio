import axios, { AxiosError, AxiosInstance, AxiosResponse } from 'axios';
import type { ApiResponse } from '../types';

// Cloudflare Pages hosts this site as static files, so production builds read the
// read-only API snapshots under /api/v1/*.json generated from the Spring Boot seed
// data (see frontend/public/api/v1). Set VITE_STATIC_DATA=false in the build
// environment to point production at a live Spring Boot API instead.
const STATIC_DATA = import.meta.env.PROD && import.meta.env.VITE_STATIC_DATA !== 'false';

const API_BASE_URL = import.meta.env.PROD
  ? '/api/v1'
  : import.meta.env.VITE_API_URL || '/api/v1';

const endpoint = (path: string) => (STATIC_DATA ? `${path}.json` : path);

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError<ApiResponse<unknown>>) => {
    if (error.response) {
      const apiError = error.response.data;
      const errorMessage = typeof apiError?.error === 'string'
        ? apiError.error
        : apiError?.error?.message || 'Unknown error';
      console.error('API Error:', errorMessage);
    } else if (error.request) {
      console.error('Network Error: No response received');
    } else {
      console.error('Error:', error.message);
    }
    return Promise.reject(error);
  }
);

export const api = {
  // Health check
  healthCheck: async (): Promise<ApiResponse<{ status: string }>> => {
    const response = await apiClient.get<ApiResponse<{ status: string }>>(endpoint('/health'));
    return response.data;
  },

  // Operational status snapshot
  getStatus: async (): Promise<ApiResponse<import('../types').StatusSnapshot>> => {
    const response = await apiClient.get(endpoint('/status'));
    return response.data;
  },

  // Aggregate first-party analytics summary
  getAnalyticsSummary: async (): Promise<ApiResponse<import('../types').AnalyticsSummary>> => {
    const response = await apiClient.get(endpoint('/analytics/summary'));
    return response.data;
  },

  // Projects
  getProjects: async (): Promise<ApiResponse<import('../types').ProjectSummary[]>> => {
    const response = await apiClient.get(endpoint('/projects'));
    return response.data;
  },

  getProject: async (slug: string): Promise<ApiResponse<import('../types').ProjectDetail>> => {
    const response = await apiClient.get(endpoint(`/projects/${slug}`));
    return response.data;
  },

  // Skills
  getSkills: async (): Promise<ApiResponse<import('../types').SkillCategory[]>> => {
    const response = await apiClient.get(endpoint('/skills'));
    return response.data;
  },

  // Experience
  getExperience: async (): Promise<ApiResponse<import('../types').Experience[]>> => {
    const response = await apiClient.get(endpoint('/experience'));
    return response.data;
  },

};

export default apiClient;
