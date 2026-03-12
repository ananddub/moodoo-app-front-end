export type NotificationType = "info" | "action" | "insight";

export interface Notification {
    id: string;
    type: NotificationType;
    title: string;
    message: string;
    timestamp: string; // ISO string
    isRead: boolean;
    metadata?: {
        actionLabel?: string;
        actionUrl?: string;
        insightData?: {
            mood?: string;
            value?: string;
            trend?: "up" | "down" | "stable";
        };
    };
    user?: {
        name: string;
        avatar?: string;
    };
}
