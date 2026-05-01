import { api } from '@/lib/api';
import {
    ApiResponse,
    CreateReflectionRequest,
    ReflectionResponse,
    ListReflectionsResponse,
} from '@/types/api';

export const reflectionService = {
    async create(data: CreateReflectionRequest): Promise<ApiResponse<ReflectionResponse>> {
        const response = await api.post<ApiResponse<ReflectionResponse>>('/users/me/reflections', data);
        return response.data;
    },

    async list(workspaceId: string, opts: { limit?: number; offset?: number; q?: string } = {}): Promise<ApiResponse<ListReflectionsResponse>> {
        const response = await api.get<ApiResponse<ListReflectionsResponse>>('/users/me/reflections', {
            params: { workspace_id: workspaceId, limit: opts.limit ?? 20, offset: opts.offset ?? 0, q: opts.q || undefined },
        });
        return response.data;
    },

    async delete(id: string): Promise<ApiResponse<null>> {
        const response = await api.delete<ApiResponse<null>>(`/users/me/reflections/${id}`);
        return response.data;
    },
};
