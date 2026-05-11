export interface SuccessResponse {
    message?: string;
    status?: string;
    successfully?: boolean;
}

export interface ErrorDetail {
    code?: number;
    error?: unknown;
    message?: string;
}

export interface ErrorResponse {
    error?: ErrorDetail;
    message?: string;
    status?: string;
    successfully?: boolean;
}

export interface SignInRequest {
    email: string;
}

export interface SignUpRequest {
    email: string;
    name: string;
    is_admin?: boolean;
    preferred_name?: string;
}

export interface VerifyRequest {
    email: string;
    otp: string;
}

export interface UserProfile {
    id?: string;
    email?: string;
    name?: string;
    preferred_name?: string;
    avatar_url?: string;
    is_admin?: boolean;
    bio?: string;
    created_at?: string;
}

export interface AuthResponse {
    access_token?: string;
    refresh_token?: string;
    user?: UserProfile;
}

export interface AuthSuccessResponse {
    data?: AuthResponse;
    message?: string;
    status?: string;
    successfully?: boolean;
}

export interface RefreshRequest {
    refresh_token: string;
}

export interface LogoutRequest {
    refresh_token: string;
}

export interface CreateWorkspaceRequest {
    name: string;
    slug: string;
    description?: string;
    logo_url?: string;
}

export interface WorkspaceStats {
    total_members?: number;
    pending_members?: number;
    accepted_members?: number;
    rejected_members?: number;
    max_users?: number;
    available_seats?: number;
}

export interface WorkspaceResponse {
    id?: string;
    name?: string;
    slug?: string;
    description?: string;
    logo_url?: string;
    employee_range?: string;
    is_active?: boolean;
    role?: string; // "admin" or "member"
    stats?: WorkspaceStats;
    created_at?: string;
    updated_at?: string;
}

export interface UpdateWorkspaceRequest {
    name?: string;
    employee_range?: string;
}

export interface InvitationResponse {
    id?: string;
    name?: string;
    slug?: string;
    logo_url?: string;
    invited_at?: string;
}

export interface InviteMembersRequest {
    emails: string[];
}

export interface MemberResponse {
    id: string;
    email?: string;
    name?: string;
    preferred_name?: string;
    avatar_url?: string;
    role?: string;
    status?: string; // "accepted", "pending", "rejected"
    joined_at?: string;
}

export interface SubmitMoodRequest {
    x: number;
    y: number;
    tags?: string[];
}

export interface MoodResponse {
    id?: number;
    mood_name?: string;
    x?: number;
    y?: number;
    tags?: string[];
    created_at?: string;
}

export interface DailyBreakdownEntry {
    date: string;
    day: string;
    average_x: number | null;
    average_y: number | null;
    entry_count: number;
}

export interface MoodHistoryBreakdown {
    daily_breakdown: DailyBreakdownEntry[];
}

export interface MoodAnalysis {
    period?: string;
    start_date?: string;
    end_date?: string;
    total_entries?: number;
    average_x?: number;
    average_y?: number;
    mood_name?: string;
    top_tags?: string[];
    distribution?: Record<string, number>;
    daily_breakdown?: DailyBreakdownEntry[];
}

export interface MoodSnapshot {
    mood_name: string;
    x: number;
    y: number;
}

export interface ReflectionResponse {
    id: string;
    body: string;
    workspace_id: string;
    mood_snapshot: MoodSnapshot | null;
    created_at: string;
}

export interface ListReflectionsResponse {
    reflections: ReflectionResponse[];
    total: number;
    has_more: boolean;
}

export interface CreateReflectionRequest {
    body: string;
    workspace_id: string;
}

export interface ProfileResponse {
    id?: string;
    email?: string;
    name?: string;
    preferred_name?: string;
    avatar_url?: string;
    bio?: string;
    created_at?: string;
    updated_at?: string;
}

export interface UpdateProfileRequest {
    name?: string;
    preferred_name?: string;
    bio?: string;
}

export interface AvatarURLResponse {
    url?: string;
}

export interface UserStatsResponse {
    checkin_count: number;
    shared_resource_count: number;
    consumed_resource_count: number;
}

export interface InvoiceResponse {
    url: string;
    filename?: string;
    expires_in?: number;
}

export interface InvoiceReceiptResponse {
    subscription_id: number;
    plan_name: string;
    amount_paise: number;
    currency: string;
    status: string;
    paid_at: string;
    rzp_payment_id?: string;
}

export interface UploadURLResponse {
    upload_url?: string;
    key?: string;
    expires_in?: number;
}

export interface ConfirmUploadRequest {
    key: string;
}

// Generic API Responses
export interface ApiResponse<T> {
    data?: T;
    error?: unknown;
    message?: string;
    status?: string;
    successfully?: boolean;
}

export interface PlanResponse {
    id?: number;
    name?: string;
    amount_paise?: number;
    billing_cycle?: string;
    currency?: string;
    is_active?: boolean;
    created_at?: string;
}

export interface CreateSubscriptionRequest {
    workspace_id: string;
    plan_id: number;
    max_users: number;
}

export interface SubscriptionResponse {
    id?: number;
    user_id?: string;
    workspace_id?: string;
    plan_id?: number;
    max_users?: number;
    amount?: number;
    amount_paid?: number;
    discount?: number;
    status?: string;
    rzp_order_id?: string;
    start_date?: string;
    expire_date?: string;
    cancelled_at?: string;
    created_at?: string;
    updated_at?: string;
}

export interface SubscriptionWithPlanResponse extends SubscriptionResponse {
    plan_name?: string;
    amount_paise?: number;
    billing_cycle?: string;
    currency?: string;
}

export interface SubscriptionStatusResponse {
    status?: string;
    is_verified?: boolean;
}

export interface VerifyPaymentRequest {
    subscription_id: number;
    rzp_order_id: string;
    rzp_payment_id: string;
    rzp_signature: string;
}
export interface CreateResourceRequest {
    name: string;
    type: string;
    workspace_id: string;
    description?: string;
    url?: string;
}

export interface ResourceResponse {
    id: string;
    name: string;
    type: string;
    workspace_id: string;
    description?: string;
    url?: string;
    created_by?: string;
    created_at?: string;
    updated_at?: string;
}

// ─── Support Tickets ──────────────────────────────────────────────────────────

export type TicketStatus = 'open' | 'closed' | 'in_progress';
export type TicketPriority = 'low' | 'medium' | 'high';

export interface TicketAttachment {
    id: string;
    filename: string;
    url: string;
    size_bytes: number;
    content_type: string;
    created_at: string;
}

export interface TicketMessage {
    id: string;
    ticket_id: string;
    author_name: string;
    author_avatar_url?: string;
    is_support_team: boolean;
    body: string;
    attachments: TicketAttachment[];
    created_at: string;
}

export interface TicketResponse {
    id: string;
    display_id: string;
    subject: string;
    status: TicketStatus;
    priority: TicketPriority;
    creator_name: string;
    creator_avatar_url?: string;
    last_activity_at: string;
    created_at: string;
    messages: TicketMessage[];
}

export interface TicketListItem {
    id: string;
    display_id: string;
    subject: string;
    status: TicketStatus;
    priority: TicketPriority;
    creator_name: string;
    last_activity_at: string;
    created_at: string;
}

export interface CreateTicketRequest {
    subject: string;
    body: string;
    priority?: TicketPriority;
}

export interface ReplyToTicketRequest {
    body: string;
    attachment_ids?: string[];
}
