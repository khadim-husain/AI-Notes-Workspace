// ============================================================
// AUTH TYPES
// ============================================================

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: "user" | "admin" | "pro";
  plan: "free" | "pro" | "enterprise";
  createdAt: string;
  preferences: UserPreferences;
}

export interface UserPreferences {
  theme: "light" | "dark" | "system";
  sidebarCollapsed: boolean;
  defaultView: "grid" | "list";
  aiEnabled: boolean;
  notificationsEnabled: boolean;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface SignupCredentials {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

// ============================================================
// NOTES TYPES
// ============================================================

export type NoteStatus = "active" | "archived" | "deleted";
export type NoteVisibility = "private" | "public";
export type NoteView = "grid" | "list";

export interface Tag {
  id: string;
  name: string;
  color: string;
  count?: number;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  tags: Tag[];
  isPinned: boolean;
  isFavorite: boolean;
  status: NoteStatus;
  visibility: NoteVisibility;
  shareId?: string;
  shareUrl?: string;
  wordCount: number;
  readTime: number;
  aiSummary?: string;
  aiActionItems?: string[];
  userId: string;
  createdAt: string;
  updatedAt: string;
  coverColor?: string;
}

export interface CreateNoteInput {
  title: string;
  content: string;
  tags?: string[];
  visibility?: NoteVisibility;
  isFavorite?: boolean;
  isPinned?: boolean;
}

export interface UpdateNoteInput {
  title?: string;
  content?: string;
  tags?: string[];
  isPinned?: boolean;
  isFavorite?: boolean;
  status?: NoteStatus;
  visibility?: NoteVisibility;
}

export interface NotesFilter {
  search?: string;
  tags?: string[];
  status?: NoteStatus;
  isFavorite?: boolean;
  sortBy?: "updatedAt" | "createdAt" | "title";
  sortOrder?: "asc" | "desc";
}

// ============================================================
// AI TYPES
// ============================================================

export type AIFeature = "summary" | "action-items" | "title" | "chat" | "enhance";

export interface AIRequest {
  noteId: string;
  content: string;
  feature: AIFeature;
  prompt?: string;
}

export interface AIResponse {
  id: string;
  feature: AIFeature;
  result: string | string[];
  tokensUsed: number;
  createdAt: string;
}

export interface AIMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export interface AIUsage {
  totalRequests: number;
  requestsToday: number;
  requestsThisMonth: number;
  tokensUsed: number;
  tokensLimit: number;
  lastUsed: string;
}

// ============================================================
// ANALYTICS TYPES
// ============================================================

export interface DailyActivity {
  date: string;
  notesCreated: number;
  notesEdited: number;
  aiRequests: number;
}

export interface WeeklyStats {
  week: string;
  notes: number;
  words: number;
  aiUsage: number;
}

export interface TagStats {
  tag: string;
  count: number;
  percentage: number;
  color: string;
}

export interface Analytics {
  totalNotes: number;
  totalWords: number;
  totalAIRequests: number;
  favoritesCount: number;
  archivedCount: number;
  publicNotesCount: number;
  productivityScore: number;
  weeklyStats: WeeklyStats[];
  dailyActivity: DailyActivity[];
  topTags: TagStats[];
  recentActivity: ActivityItem[];
}

export interface ActivityItem {
  id: string;
  type: "created" | "edited" | "archived" | "shared" | "ai_used" | "favorited";
  noteTitle: string;
  noteId: string;
  timestamp: string;
  description: string;
}

// ============================================================
// UI TYPES
// ============================================================

export interface UIState {
  sidebarOpen: boolean;
  commandPaletteOpen: boolean;
  aiPanelOpen: boolean;
  searchQuery: string;
  activeNoteId: string | null;
  notesView: NoteView;
  theme: "light" | "dark" | "system";
}

export interface Notification {
  id: string;
  type: "info" | "success" | "warning" | "error";
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

// ============================================================
// API TYPES
// ============================================================

export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface ApiError {
  message: string;
  code: string;
  status: number;
}
