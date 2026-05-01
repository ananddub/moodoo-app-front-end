import { api } from '@/lib/api';
import {
    ApiResponse,
    TicketAttachment,
    TicketListItem,
    TicketResponse,
    CreateTicketRequest,
    ReplyToTicketRequest,
} from '@/types/api';

export const supportService = {
    async listTickets(): Promise<ApiResponse<TicketListItem[]>> {
        const response = await api.get<ApiResponse<TicketListItem[]>>('/support/tickets');
        return response.data;
    },

    async getTicket(ticketId: string): Promise<ApiResponse<TicketResponse>> {
        const response = await api.get<ApiResponse<TicketResponse>>(`/support/tickets/${ticketId}`);
        return response.data;
    },

    async createTicket(data: CreateTicketRequest): Promise<ApiResponse<TicketResponse>> {
        const response = await api.post<ApiResponse<TicketResponse>>('/support/tickets', data);
        return response.data;
    },

    async replyToTicket(
        ticketId: string,
        data: ReplyToTicketRequest,
    ): Promise<ApiResponse<TicketResponse>> {
        const response = await api.post<ApiResponse<TicketResponse>>(
            `/support/tickets/${ticketId}/reply`,
            data,
        );
        return response.data;
    },

    async uploadAttachment(file: File): Promise<ApiResponse<TicketAttachment>> {
        const form = new FormData();
        form.append('file', file);
        const response = await api.post<ApiResponse<TicketAttachment>>(
            '/support/attachments',
            form,
            { headers: { 'Content-Type': 'multipart/form-data' } },
        );
        return response.data;
    },
};
