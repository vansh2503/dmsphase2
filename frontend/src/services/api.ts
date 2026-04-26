import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import toast from 'react-hot-toast';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add JWT token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('token');
    
    if (token) {
      try {
        // Validate token expiration before sending request
        const tokenPayload = JSON.parse(atob(token.split('.')[1]));
        const expirationTime = tokenPayload.exp * 1000;
        const currentTime = Date.now();

        if (currentTime >= expirationTime) {
          // Token expired, clear storage and redirect
          console.log('Token expired before request, redirecting to login');
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
          return Promise.reject(new Error('Token expired'));
        }

        // Token valid, add to headers
        if (config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch (error) {
        // Invalid token format, clear storage
        console.error('Invalid token format:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(new Error('Invalid token'));
      }
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error: AxiosError<{ message?: string }>) => {
    if (error.response) {
      const status = error.response.status;

      switch (status) {
        case 401:
          // Unauthorized - clear token and redirect to login
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
          // Only show toast for 401 (session expired)
          toast.error('Session expired. Please login again.');
          break;
        case 403:
          // Don't show toast for 403 - let components handle it
          console.warn('403 Forbidden:', error.response.data?.message);
          break;
        case 404:
          // Don't show toast for 404 - let components handle it
          console.warn('404 Not Found:', error.response.data?.message);
          break;
        case 409:
          // Don't show toast for 409 - let components handle it
          console.warn('409 Conflict:', error.response.data?.message);
          break;
        case 500:
          // Don't show toast for 500 - let components handle it
          console.error('500 Server Error:', error.response.data?.message);
          break;
        default:
          // Don't show toast for other errors - let components handle it
          console.error('API Error:', status, error.response.data?.message);
      }
    } else if (error.request) {
      // Only log network errors, don't show toast
      console.error('Network error:', error.message);
    } else {
      console.error('Request error:', error.message);
    }

    return Promise.reject(error);
  }
);

export default api;
