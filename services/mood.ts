import { api } from '@/lib/api';
import {
    SubmitMoodRequest,
    MoodResponse,
    MoodAnalysis,
    ApiResponse
} from '@/types/api';

export const moodService = {
    async submitMood(workspaceId: string, data: SubmitMoodRequest): Promise<ApiResponse<MoodResponse>> {
        const response = await api.post<ApiResponse<MoodResponse>>(`/workspaces/${workspaceId}/mood`, data);
        return response.data;
    },

    async getMonthlyAnalysis(workspaceId: string): Promise<ApiResponse<MoodAnalysis>> {
        const response = await api.get<ApiResponse<MoodAnalysis>>(`/workspaces/${workspaceId}/mood/analysis/monthly`);
        return response.data;
    },

    async getWeeklyAnalysis(workspaceId: string): Promise<ApiResponse<MoodAnalysis>> {
        const response = await api.get<ApiResponse<MoodAnalysis>>(`/workspaces/${workspaceId}/mood/analysis/weekly`);
        return response.data;
    },

    async getMyMoodHistory(workspaceId: string, limit: number = 50): Promise<ApiResponse<MoodResponse[]>> {
        const response = await api.get<ApiResponse<MoodResponse[]>>(`/workspaces/${workspaceId}/mood/me`, {
            params: { limit }
        });
        return response.data;
    }
};
