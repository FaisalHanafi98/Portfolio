import axios, { AxiosError, AxiosInstance, AxiosResponse } from 'axios';
import { IS_STATIC_DATA } from '../lib/runtimeMode';
import { staticSnapshot } from './staticSnapshots';
import type { ApiResponse } from '../types';

// Cloudflare Pages hosts this site as static files, so the static build reads
// snapshot JSON bundled from src/api/snapshots/v1 (generated from the Spring
// Boot seed data; see frontend/scripts/snapshot-api.mjs) without any network
// requests. The standard production build keeps using a live Spring Boot API;
// run npm run build:static for the static export.
const API_BASE_URL = import.meta.env.PROD
  ? '/api/v1'
  : import.meta.env.VITE_API_URL || '/api/v1';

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

async function getStatic<T>(path: string): Promise<T> {
  return staticSnapshot<T>(path);
}

async function getLive<T>(path: string): Promise<T> {
  const response = await apiClient.get<T>(path);
  return response.data;
}

export const api = {
  // Health check
  healthCheck: async (): Promise<ApiResponse<{ status: string }>> => {
    return IS_STATIC_DATA
      ? getStatic<ApiResponse<{ status: string }>>('health')
      : getLive<ApiResponse<{ status: string }>>('/health');
  },

  // Operational status snapshot
  getStatus: async (): Promise<ApiResponse<import('../types').StatusSnapshot>> => {
    return IS_STATIC_DATA
      ? getStatic<ApiResponse<import('../types').StatusSnapshot>>('status')
      : getLive<ApiResponse<import('../types').StatusSnapshot>>('/status');
  },

  // Aggregate first-party analytics summary
  getAnalyticsSummary: async (): Promise<ApiResponse<import('../types').AnalyticsSummary>> => {
    return IS_STATIC_DATA
      ? getStatic<ApiResponse<import('../types').AnalyticsSummary>>('analytics/summary')
      : getLive<ApiResponse<import('../types').AnalyticsSummary>>('/analytics/summary');
  },

  // Projects
  getProjects: async (): Promise<ApiResponse<import('../types').ProjectSummary[]>> => {
    return IS_STATIC_DATA
      ? getStatic<ApiResponse<import('../types').ProjectSummary[]>>('projects')
      : getLive<ApiResponse<import('../types').ProjectSummary[]>>('/projects');
  },

  getProject: async (slug: string): Promise<ApiResponse<import('../types').ProjectDetail>> => {
    return IS_STATIC_DATA
      ? getStatic<ApiResponse<import('../types').ProjectDetail>>(`projects/${slug}`)
      : getLive<ApiResponse<import('../types').ProjectDetail>>(`/projects/${slug}`);
  },

  // Skills
  getSkills: async (): Promise<ApiResponse<import('../types').SkillCategory[]>> => {
    return IS_STATIC_DATA
      ? getStatic<ApiResponse<import('../types').SkillCategory[]>>('skills')
      : getLive<ApiResponse<import('../types').SkillCategory[]>>('/skills');
  },

  // Experience
  getExperience: async (): Promise<ApiResponse<import('../types').Experience[]>> => {
    return IS_STATIC_DATA
      ? getStatic<ApiResponse<import('../types').Experience[]>>('experience')
      : getLive<ApiResponse<import('../types').Experience[]>>('/experience');
  },

};

export default apiClient;
