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
}

export interface WorkspaceResponse {
    id?: string;
    name?: string;
    slug?: string;
    description?: string;
    logo_url?: string;
    is_active?: boolean;
    role?: string; // "admin" or "member"
    stats?: WorkspaceStats;
    created_at?: string;
    updated_at?: string;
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
    status?: string;
    joined_at?: string;
}

export interface SubmitMoodRequest {
    x: number;
    y: number;
}

export interface MoodResponse {
    id?: number;
    mood_name?: string;
    x?: number;
    y?: number;
    created_at?: string;
}

export interface MemberMoodSummary {
    user_id?: string;
    user_name?: string;
    mood_name?: string;
    average_x?: number;
    average_y?: number;
    entry_count?: number;
}

export interface MoodAnalysis {
    period?: string; // "weekly" or "monthly"
    start_date?: string;
    end_date?: string;
    total_entries?: number;
    average_x?: number;
    average_y?: number;
    mood_name?: string;
    distribution?: Record<string, number>;
    member_moods?: MemberMoodSummary[];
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
    created_at?: string;
}
