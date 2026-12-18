import axios from 'axios';
import {
  assertRuntimeAttribution,
  verifyVisibleSeal,
} from '@/utils/attribution';

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token and verify attribution integrity on every request
client.interceptors.request.use((config) => {
  if (!assertRuntimeAttribution() || !verifyVisibleSeal()) {
    return Promise.reject(
      new Error('Attribution integrity verification failed.'),
    );
  }
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// On 401 redirect to login
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

export default client;
