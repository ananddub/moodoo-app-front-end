// Feature flags. Edit a value here, save, HMR picks it up.
// Values are compiled into the bundle — clients cannot override.
//
// To toggle a feature: flip true ↔ false on its line below.
// To add a new flag: add a line, then reference FLAGS.<name> wherever
//   you want to gate something.

export const FLAGS = {
    // ─── Routes ────────────────────────────────────────────────────────
    // Whole pages. When false, the route 404s and the nav link disappears.
    analytics: true,              // /dashboard/analytics
    team: true,                   // /dashboard/team (admin only)
    notifications: true,          // /dashboard/notifications
    support: false,               // /dashboard/support — under construction
    pricing: true,                // /(onboarding)/pricing
    payment: true,                // /(onboarding)/payment

    // ─── Dashboard widgets ─────────────────────────────────────────────
    // Sections rendered on the main dashboard.
    teamMoodSection: true,        // Team Mood accordion (admin)
    paymentHistory: true,         // Payment History accordion (admin)
    userManagement: true,         // User Management accordion (admin)
    shareResource: true,          // "Share an Uplift" modal
    findInspiration: true,        // "Find Inspiration" modal
    reflections: true,            // Micro Reflection input + reflection gallery

    // ─── Admin actions ─────────────────────────────────────────────────
    // Specific admin-only features within larger pages.
    broadcastNotification: true,  // "Create" tab on notifications page
    workspaceUpdate: true,        // Admin workspace name + size form on settings
    invoiceDownload: true,        // Download Invoice button on payment history
} as const;

export type FeatureFlag = keyof typeof FLAGS;
