import { api } from '@/lib/api';
import {
    ApiResponse,
    CreateSubscriptionRequest,
    SubscriptionResponse,
    SubscriptionWithPlanResponse,
    SubscriptionStatusResponse,
    VerifyPaymentRequest,
    InvoiceResponse,
} from '@/types/api';

export const subscriptionService = {
    async createSubscription(data: CreateSubscriptionRequest): Promise<ApiResponse<SubscriptionResponse>> {
        const response = await api.post<ApiResponse<SubscriptionResponse>>('/subscriptions', data);
        return response.data;
    },

    async getMySubscriptions(): Promise<ApiResponse<SubscriptionResponse[]>> {
        const response = await api.get<ApiResponse<SubscriptionResponse[]>>('/subscriptions/me');
        return response.data;
    },

    async getSubscriptionById(id: number): Promise<ApiResponse<SubscriptionResponse>> {
        const response = await api.get<ApiResponse<SubscriptionResponse>>(`/subscriptions/${id}`);
        return response.data;
    },

    async getSubscriptionWithPlan(id: number): Promise<ApiResponse<SubscriptionWithPlanResponse>> {
        const response = await api.get<ApiResponse<SubscriptionWithPlanResponse>>(`/subscriptions/${id}/details`);
        return response.data;
    },

    async getSubscriptionStatus(id: number): Promise<ApiResponse<SubscriptionStatusResponse>> {
        const response = await api.get<ApiResponse<SubscriptionStatusResponse>>(`/subscriptions/${id}/status`);
        return response.data;
    },

    async getWorkspaceSubscription(workspaceId: string): Promise<ApiResponse<SubscriptionResponse>> {
        const response = await api.get<ApiResponse<SubscriptionResponse>>(`/subscriptions/workspace/${workspaceId}`);
        return response.data;
    },

    async verifyPayment(id: number, data: VerifyPaymentRequest): Promise<ApiResponse<SubscriptionResponse>> {
        const response = await api.post<ApiResponse<SubscriptionResponse>>(`/subscriptions/${id}/verify`, data);
        return response.data;
    },

    async cancelSubscription(id: number): Promise<ApiResponse<SubscriptionResponse>> {
        const response = await api.post<ApiResponse<SubscriptionResponse>>(`/subscriptions/${id}/cancel`);
        return response.data;
    },

    async getInvoiceUrl(id: number): Promise<ApiResponse<InvoiceResponse>> {
        const response = await api.get<ApiResponse<InvoiceResponse>>(`/subscriptions/${id}/invoice`);
        return response.data;
    },
};
