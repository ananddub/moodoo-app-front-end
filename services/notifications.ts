import { api } from '@/lib/api';
import { ApiResponse } from '@/types/api';
import { Notification } from '@/types/notification';

export const notificationService = {
    async getNotifications(filter?: 'all' | 'read' | 'unread'): Promise<Notification[]> {
        const params = filter && filter !== 'all' ? { filter } : {};
        const response = await api.get<ApiResponse<Notification[]>>('/notifications', { params });
        return response.data.data ?? [];
    },

    async markAsRead(id: string): Promise<void> {
        await api.patch(`/notifications/${id}/read`);
    },

    async markAllAsRead(): Promise<void> {
        await api.patch('/notifications/read-all');
    },

    async deleteNotification(id: string): Promise<void> {
        await api.delete(`/notifications/${id}`);
    },

    async broadcast(workspaceId: string, message: string): Promise<void> {
        await api.post(`/workspaces/${workspaceId}/notifications/broadcast`, { message });
    },
};
