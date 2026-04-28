import { api } from '@/lib/api';
import { ApiResponse, PlanResponse } from '@/types/api';

export const planService = {
    async getPlans(): Promise<ApiResponse<PlanResponse[]>> {
        const response = await api.get<ApiResponse<PlanResponse[]>>('/plans');
        return response.data;
    },

    async getPlanById(id: number): Promise<ApiResponse<PlanResponse>> {
        const response = await api.get<ApiResponse<PlanResponse>>(`/plans/${id}`);
        return response.data;
    },
};
