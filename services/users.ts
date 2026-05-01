import { api } from '@/lib/api';
import {
    ApiResponse,
    ProfileResponse,
    UpdateProfileRequest,
    AvatarURLResponse,
    UploadURLResponse,
    ConfirmUploadRequest,
    SuccessResponse,
    UserStatsResponse,
} from '@/types/api';

export const userService = {
    async getProfile(): Promise<ApiResponse<ProfileResponse>> {
        const response = await api.get<ApiResponse<ProfileResponse>>('/profile');
        return response.data;
    },

    async updateProfile(data: UpdateProfileRequest): Promise<ApiResponse<ProfileResponse>> {
        const response = await api.patch<ApiResponse<ProfileResponse>>('/profile', data);
        return response.data;
    },

    async getAvatarUrl(): Promise<ApiResponse<AvatarURLResponse>> {
        const response = await api.get<ApiResponse<AvatarURLResponse>>('/profile/avatar');
        return response.data;
    },

    async getUploadUrl(): Promise<ApiResponse<UploadURLResponse>> {
        const response = await api.post<ApiResponse<UploadURLResponse>>('/profile/avatar/upload-url');
        return response.data;
    },

    async confirmUpload(data: ConfirmUploadRequest): Promise<ApiResponse<ProfileResponse>> {
        const response = await api.post<ApiResponse<ProfileResponse>>('/profile/avatar/confirm', data);
        return response.data;
    },

    async getUserStats(workspaceId?: string): Promise<ApiResponse<UserStatsResponse>> {
        const response = await api.get<ApiResponse<UserStatsResponse>>('/users/me/stats', {
            params: workspaceId ? { workspace_id: workspaceId } : undefined,
        });
        return response.data;
    },
};
