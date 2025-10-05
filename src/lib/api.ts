import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { getToken, removeToken } from './auth';
import { ApiError } from '@/types';

// Default to localhost if NEXT_PUBLIC_API_URL is not set
const DEFAULT_API_URL = 'http://localhost:3000';

// Create axios instance with default config
const api: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {

    // Handle 401 Unauthorized errors
    if (error.response?.status === 401) {
      removeToken();
      // Only redirect if we're in the browser
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }

    interface ErrorResponse {
      message?: string;
      errors?: Record<string, string[]>;
    }

    // Transform error response
    const apiError: ApiError = {
      message: (error.response?.data as ErrorResponse)?.message || 'An unexpected error occurred',
      status: error.response?.status || 500,
      errors: (error.response?.data as ErrorResponse)?.errors,
    };

    return Promise.reject(apiError);
  }
);

/**
 * Generic GET request with pagination and filters
 */
export const getPaginatedData = async <T>(
  endpoint: string,
  page = 1,
  limit = 10,
  search?: string,
  sortBy?: string,
  sortOrder: 'asc' | 'desc' = 'asc'
) => {
  const params = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString(),
    ...(search && { search }),
    ...(sortBy && { sortBy }),
    ...(sortOrder && { sortOrder }),
  });

  return api.get<T>(`${endpoint}?${params}`);
};

/**
 * File upload helper
 */
export const uploadFile = async (
  file: File,
  companyId?: string,
  onProgress?: (progress: number) => void
) => {
  const formData = new FormData();
  formData.append('document', file);
  if (companyId) {
    formData.append('companyId', companyId);
  }

  return api.post('/api/upload/document', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      if (progressEvent.total && onProgress) {
        const progress = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        onProgress(progress);
      }
    },
  });
};

export default api;