/** Shapes returned by the Django API (see the serializers in each apps/ package). */

export type Role = "admin" | "user";

export interface SessionUser {
  id: number;
  username: string;
  email: string;
  role: Role;
}

export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

// ---------- Projects ----------

export type ProjectStatus = "not_started" | "in_progress" | "completed" | "on_hold" | "overdue";

export interface ProjectListItem {
  id: number;
  name: string;
  description: string | null;
  status: ProjectStatus;
  due_date: string | null;
}

export type PermissionCode =
  | "project.edit"
  | "task.manage"
  | "request.decide"
  | "member.invite"
  | "member.remove"
  | "role.assign"
  | "role.manage";

export interface RoleSummary {
  /** null only for a member the server hasn't moved onto a dynamic role yet. */
  id: number | null;
  name: string;
  rank: number;
}

export interface ProjectRole {
  id: number;
  name: string;
  /** 1 to 99; the owner is 100. Higher outranks lower. */
  rank: number;
  permissions: PermissionCode[];
  is_default: boolean;
  member_count: number;
  created_at: string;
}

export interface ProjectRoleInput {
  name: string;
  rank: number;
  permissions: PermissionCode[];
  is_default?: boolean;
}

export interface ProjectRoles {
  roles: ProjectRole[];
  permissions: Array<{ code: PermissionCode; description: string }>;
}

export interface ProjectMember {
  id: number;
  user: string;
  user_id: number;
  joined_at: string;
  membership_url: string | null;
  is_owner: boolean;
  /** null for the owner. */
  role: RoleSummary | null;
  rank: number;
  presence: Presence | null;
}

export interface ProjectAccess {
  is_owner: boolean;
  rank: number;
  role: RoleSummary | null;
  /** Includes "project.delete" for the owner. */
  permissions: Array<PermissionCode | "project.delete">;
}

export interface Project extends ProjectListItem {
  created_at: string;
  total_tasks: number;
  total_member_count: number;
  owner: { id: number; username: string };
  members: ProjectMember[];
  /** The signed-in user's rank and permissions here; null for staff viewing a project they're not in. */
  my_access: ProjectAccess | null;
}

export interface ProjectInput {
  name: string;
  description: string;
  due_date: string | null;
  status: ProjectStatus;
}

export interface Invitation {
  id: number;
  project: number;
  email: string;
  project_name: string;
  inviter_email: string;
  inviter_name: string;
  created_at: string;
  expires_at: string;
  accepted: boolean;
  accepted_at: string | null;
}

// ---------- Tasks ----------

export type TaskStatus = "not_started" | "in_progress" | "completed" | "overdue";
export type TaskPriority = "low" | "medium" | "high" | "urgent";

export interface TaskListItem {
  id: number;
  name: string;
  due_date: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  project: number;
  project_name: string;
  need_approval: boolean;
  total_assignees: number;
}

export interface TaskAssignment {
  id: number;
  user: number;
  username: string;
  assigned_at: string;
  membership_url: string | null;
}

export interface Task extends TaskListItem {
  description: string;
  created_at: string;
  updated_at: string;
  assigned_by: number;
  approved_by: number | null;
  assignments_: TaskAssignment[];
}

export interface TaskInput {
  name: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  need_approval: boolean;
  assignees: number[];
}

export interface Comment {
  id: number;
  task: { id: number; name: string };
  author: number;
  author_username: string;
  content: string;
  created_at: string;
  reply_count: number;
  has_replies: boolean;
}

export interface StatusChangeRequest {
  id: number;
  task: { id: number; name: string };
  user: number;
  user_username: string;
  request_time: string;
  reason: string | null;
  status: "pending" | "approved" | "rejected";
  approved_by: number | null;
}

// ---------- Notifications ----------

export interface Notification {
  id: number;
  message: string;
  is_read: boolean;
  created_at: string;
  notification_type: string;
  priority: "low" | "medium" | "high";
}

export interface NotificationPreferences {
  user: number;
  preferences: Record<string, boolean>;
}

/** Message pushed over the notifications WebSocket. */
export interface LiveNotification {
  title: string;
  body: string;
  url?: string | null;
}

// ---------- Users ----------

export interface Profile {
  user: {
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    email_verified: boolean;
    plan: string | null;
  };
  address: string | null;
  city: string | null;
  country: string | null;
  date_of_birth: string | null;
  first_name: string;
  last_name: string;
  profile_picture: string | null;
  /** 128px copy for small places. */
  profile_picture_small: string | null;
  phone_number: string | null;
  owned_projects_count: number;
  participated_projects_count: number;
  job_title: string;
  bio: string;
  /** When off, other people see neither "online now" nor "last active". */
  show_presence: boolean;
}

/** Both fields are null when the person hides their presence. */
export interface Presence {
  online: boolean | null;
  last_seen: string | null;
}

export interface PublicProfile {
  username: string;
  first_name: string;
  last_name: string;
  job_title: string;
  bio: string;
  avatar: string | null;
  avatar_small: string | null;
  date_joined: string;
  presence: Presence;
  shared_projects: Array<{ id: number; name: string }>;
  is_me: boolean;
}

/** One signed-in device. */
export interface UserSessionInfo {
  id: string;
  user_agent: string;
  ip_address: string | null;
  created_at: string;
  last_used_at: string;
  expires_at: string;
  current: boolean;
}

export type OtpPurpose = "REGISTRATION" | "EMAIL_CHANGE" | "PASSWORD_RESET";

// ---------- Subscriptions ----------

export interface Plan {
  id: number;
  name: "basic" | "pro" | "enterprise";
  label: string;
  description: string | null;
  price: string;
  duration_days: number;
  max_projects: number;
  max_members_per_project: number;
}

export interface Subscription {
  id: number;
  plan: Plan;
  start_date: string;
  end_date: string | null;
  is_active: boolean;
  cancel_at_period_end: boolean;
  /** free: Basic. card: renews through Stripe. manual: paid one period at a time. */
  billing: "free" | "card" | "manual";
}

export type PaymentStatus = "pending" | "succeeded" | "failed" | "rejected";
export type PaymentMethod = "card" | "bank_transfer" | "bkash" | "nagad" | "other";

export interface Payment {
  id: number;
  plan: Plan | null;
  amount: string;
  currency: string;
  date: string;
  provider: "stripe" | "manual";
  payment_method: PaymentMethod;
  status: PaymentStatus;
  reference: string;
  note: string;
  review_note: string;
  reviewed_at: string | null;
}

export interface AdminPayment extends Payment {
  user: { id: number; username: string; email: string };
  reviewed_by: string | null;
}

export interface BillingConfig {
  currency: string;
  stripe_enabled: boolean;
  stripe_publishable_key: string | null;
  manual_enabled: boolean;
  manual_methods: { value: PaymentMethod; label: string }[];
  manual_instructions: string;
}

// ---------- Support ----------

export type TicketStatus = "open" | "answered" | "closed";
export type TicketCategory = "billing" | "account" | "bug" | "feature" | "other";

export interface SupportTicket {
  id: number;
  subject: string;
  category: TicketCategory;
  category_label: string;
  status: TicketStatus;
  created_at: string;
  updated_at: string;
  user: string;
  message_count: number | null;
  last_message_at: string | null;
}

export interface SupportMessage {
  id: number;
  body: string;
  from_staff: boolean;
  created_at: string;
  /** null on a staff reply when you aren't staff: it shows as "Support". */
  author: string | null;
}

export interface SupportTicketDetail extends SupportTicket {
  messages: SupportMessage[];
}

// ---------- Admin ----------

export interface AdminUser {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  role: Role;
  is_active: boolean;
}

export interface AdminProject extends ProjectListItem {
  /** Owner's username */
  owner: string;
}

export interface CountByKey {
  count: number;
  [key: string]: string | number | null;
}

// ---------- Dashboard ----------

export interface DashboardUpcomingTask {
  id: number;
  name: string;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
  project: number;
  project_name: string;
}

export interface DashboardStats {
  projects: { total: number; by_status: Partial<Record<ProjectStatus, number>> };
  tasks: {
    total: number;
    by_status: Partial<Record<TaskStatus, number>>;
    overdue: number;
    due_this_week: number;
    urgent: number;
  };
  reviews_pending: number;
  unread_notifications: number;
  upcoming: DashboardUpcomingTask[];
}
