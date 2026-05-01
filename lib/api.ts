import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { AuthSuccessResponse, RefreshRequest } from '@/types/api';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add the access token to headers
api.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => console.error(error)
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

        // Skip refresh only for endpoints that don't have/need an access token
        const skipRefresh =
            originalRequest.url?.includes('/auth/refresh') ||
            originalRequest.url?.includes('/auth/signin') ||
            originalRequest.url?.includes('/auth/signup') ||
            originalRequest.url?.includes('/auth/admin/signin') ||
            originalRequest.url?.includes('/auth/admin/signup') ||
            originalRequest.url?.includes('/auth/verify') ||
            originalRequest.url?.includes('/auth/logout');

        if (error.response?.status === 401 && !originalRequest._retry && !skipRefresh) {
            originalRequest._retry = true;
            const refreshToken = typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null;

            if (refreshToken) {
                try {
                    const response = await axios.post<AuthSuccessResponse>(`${API_URL}/auth/refresh`, {
                        refresh_token: refreshToken,
                    } as RefreshRequest);

                    if (response.data.successfully && response.data.data) {
                        const { access_token, refresh_token } = response.data.data;
                        if (access_token) localStorage.setItem('accessToken', access_token);
                        if (refresh_token) localStorage.setItem('refreshToken', refresh_token);

                        originalRequest.headers.Authorization = `Bearer ${access_token}`;
                        return api(originalRequest);
                    }
                } catch (refreshError) {
                    console.error("Token refresh failed:", refreshError);
                    // Clear tokens and redirect to login if refresh fails
                    if (typeof window !== 'undefined') {
                        localStorage.removeItem('accessToken');
                        localStorage.removeItem('refreshToken');
                        localStorage.removeItem('user');
                        window.location.href = '/signin';
                    }
                }
            }
        }
        return Promise.reject(error);
    }
);
