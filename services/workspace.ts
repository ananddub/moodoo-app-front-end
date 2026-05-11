import { api } from '@/lib/api';
import {
    WorkspaceResponse,
    CreateWorkspaceRequest,
    UpdateWorkspaceRequest,
    InviteMembersRequest,
    InvitationResponse,
    MemberResponse,
    ApiResponse,
    SuccessResponse
} from '@/types/api';

export const workspaceService = {
    async listWorkspaces(): Promise<ApiResponse<WorkspaceResponse[]>> {
        const response = await api.get<ApiResponse<WorkspaceResponse[]>>('/workspaces');
        return response.data;
    },

    async createWorkspace(data: CreateWorkspaceRequest): Promise<ApiResponse<WorkspaceResponse>> {
        const response = await api.post<ApiResponse<WorkspaceResponse>>('/workspaces', data);
        return response.data;
    },

    async getWorkspace(id: string): Promise<ApiResponse<WorkspaceResponse>> {
        const response = await api.get<ApiResponse<WorkspaceResponse>>(`/workspaces/${id}`);
        return response.data;
    },

    async updateWorkspace(id: string, data: UpdateWorkspaceRequest): Promise<ApiResponse<WorkspaceResponse>> {
        const response = await api.patch<ApiResponse<WorkspaceResponse>>(`/workspaces/${id}`, data);
        return response.data;
    },

    async listMembers(workspaceId: string): Promise<ApiResponse<MemberResponse[]>> {
        const response = await api.get<ApiResponse<MemberResponse[]>>(`/workspaces/${workspaceId}/members`);
        return response.data;
    },

    async inviteMembers(workspaceId: string, data: InviteMembersRequest): Promise<SuccessResponse> {
        const response = await api.post<SuccessResponse>(`/workspaces/${workspaceId}/members`, data);
        return response.data;
    },

    async removeMember(workspaceId: string, userId: string): Promise<SuccessResponse> {
        const response = await api.delete<SuccessResponse>(`/workspaces/${workspaceId}/members/${userId}`);
        return response.data;
    },

    async listInvitations(): Promise<ApiResponse<InvitationResponse[]>> {
        const response = await api.get<ApiResponse<InvitationResponse[]>>('/workspaces/invitations');
        return response.data;
    },

    async acceptInvitation(workspaceId: string): Promise<SuccessResponse> {
        const response = await api.post<SuccessResponse>(`/workspaces/${workspaceId}/invitations/accept`);
        return response.data;
    },

    async rejectInvitation(workspaceId: string): Promise<SuccessResponse> {
        const response = await api.post<SuccessResponse>(`/workspaces/${workspaceId}/invitations/reject`);
        return response.data;
    },


};
