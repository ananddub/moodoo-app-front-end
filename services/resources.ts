import { api } from '@/lib/api';
import { CreateResourceRequest, ResourceResponse, ApiResponse } from '@/types/api';

export const resourceService = {
    async createResource(data: CreateResourceRequest): Promise<ApiResponse<ResourceResponse>> {
        const response = await api.post<ApiResponse<ResourceResponse>>('/resources', data);
        return response.data;
    },

    async getResources(workspaceId: string): Promise<ApiResponse<ResourceResponse[]>> {
        const response = await api.get<ApiResponse<ResourceResponse[]>>('/resources', {
            params: { workspace_id: workspaceId }
        });
        return response.data;
    },

    async recordView(id: string): Promise<ApiResponse<null>> {
        const response = await api.post<ApiResponse<null>>(`/resources/${id}/view`);
        return response.data;
    },
};
