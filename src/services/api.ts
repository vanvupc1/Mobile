import axios, { type AxiosInstance } from 'axios';

let apiClient: AxiosInstance = axios.create({
  timeout: 6000,
  headers: { 'Content-Type': 'application/json' },
});

export function configureApiClient(baseURL: string, token?: string) {
  const cleanUrl = baseURL.replace(/\/+$/, '');
  apiClient = axios.create({
    baseURL: cleanUrl,
    timeout: 6000,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
}

export function getApiClient(): AxiosInstance {
  return apiClient;
}
