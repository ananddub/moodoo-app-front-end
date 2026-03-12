import { api } from '@/lib/api';
import {
    SignInRequest,
    SignUpRequest,
    VerifyRequest,
    LogoutRequest,
    SuccessResponse,
    AuthSuccessResponse,
    ApiResponse,
    UserProfile,
    UpdateProfileRequest
} from '@/types/api';

export const authService = {
    async signIn(data: SignInRequest): Promise<SuccessResponse> {
        const response = await api.post<SuccessResponse>('/auth/signin', data);
        return response.data;
    },

    async signUp(data: SignUpRequest): Promise<SuccessResponse> {
        // Default sign up is for admins/workspace creators
        const response = await api.post<SuccessResponse>('/auth/admin/signup', data);
        return response.data;
    },

    async adminSignIn(data: SignInRequest): Promise<SuccessResponse> {
        const response = await api.post<SuccessResponse>('/auth/admin/signin', data);
        return response.data;
    },

    async adminSignUp(data: SignUpRequest): Promise<SuccessResponse> {
        const response = await api.post<SuccessResponse>('/auth/admin/signup', data);
        return response.data;
    },

    async verify(data: VerifyRequest): Promise<AuthSuccessResponse> {
        const response = await api.post<AuthSuccessResponse>('/auth/verify', data);
        return response.data;
    },

    async logout(data: LogoutRequest): Promise<SuccessResponse> {
        const response = await api.post<SuccessResponse>('/auth/logout', data);
        return response.data;
    },

    async getCurrentUser(): Promise<ApiResponse<UserProfile>> {
        const response = await api.get<ApiResponse<UserProfile>>('/auth/whoami');
        return response.data;
    },

    async updateProfile(data: UpdateProfileRequest): Promise<ApiResponse<UserProfile>> {
        const response = await api.patch<ApiResponse<UserProfile>>('/profile', data);
        return response.data;
    },

    // Helper to clear local storage
    clearSession() {
        if (typeof window !== 'undefined') {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('user');
        }
    }
};
