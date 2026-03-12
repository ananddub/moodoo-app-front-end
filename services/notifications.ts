import { Notification } from "@/types/notification";

// Mock Data
let MOCK_NOTIFICATIONS: Notification[] = [
    {
        id: "1",
        type: "info",
        title: "Just submitted a vote",
        message: "Orville Fernandes has recorded his feeling...",
        timestamp: new Date().toISOString(), // Today
        isRead: false,
        user: {
            name: "Orville Fernandes",
            avatar: "O"
        }
    },
    {
        id: "2",
        type: "action",
        title: "Take a quick check-in",
        message: "How are you feeling right now?",
        timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(), // 1 hr ago
        isRead: false,
        metadata: {
            actionLabel: "Tap to Record Mood",
            actionUrl: "/dashboard"
        }
    },
    {
        id: "3",
        type: "insight",
        title: "Your mood pattern today",
        message: "Here's a quick snapshot of how your day...",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hrs ago
        isRead: true,
        metadata: {
            insightData: {
                mood: "High and Pleasant",
                value: "Energetic",
                trend: "up"
            }
        }
    },
    {
        id: "4",
        type: "info",
        title: "You've been showing up ✨",
        message: "Keep your reflection streak going...",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // Yesterday
        isRead: true,
        user: {
            name: "System",
            avatar: "S"
        }
    },
    {
        id: "5",
        type: "info",
        title: "Your mood changed noticeably",
        message: "We noticed a shit in your energy levels...",
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 25).toISOString(), // Yesterday
        isRead: true
    }
];

export const notificationService = {
    async getNotifications(): Promise<Notification[]> {
        // Simulate network delay
        return new Promise((resolve) => {
            setTimeout(() => resolve([...MOCK_NOTIFICATIONS]), 500);
        });
    },

    async markAsRead(id: string): Promise<boolean> {
        const index = MOCK_NOTIFICATIONS.findIndex(n => n.id === id);
        if (index !== -1) {
            MOCK_NOTIFICATIONS[index].isRead = true;
            return true;
        }
        return false;
    },

    async markAllAsRead(): Promise<boolean> {
        MOCK_NOTIFICATIONS.forEach(n => n.isRead = true);
        return true;
    },

    async deleteNotification(id: string): Promise<boolean> {
        MOCK_NOTIFICATIONS = MOCK_NOTIFICATIONS.filter(n => n.id !== id);
        return true;
    }
};
