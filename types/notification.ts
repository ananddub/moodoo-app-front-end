export type NotificationType = "info" | "action" | "insight";

export interface NotificationUser {
    name: string;
    avatar_url?: string | null;
}

export interface NotificationMetadata {
    action_label?: string;
    action_url?: string;
    insight?: {
        label: string;
        mood: string;
        last_updated_at: string;
    };
}

export interface Notification {
    id: string;
    type: NotificationType;
    title: string;
    message: string;
    is_read: boolean;
    created_at: string;
    user?: NotificationUser | null;
    metadata?: NotificationMetadata | null;
}
