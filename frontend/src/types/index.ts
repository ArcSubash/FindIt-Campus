// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface User {
  id: string
  name: string
  email: string
  role: 'STUDENT' | 'ADMIN'
  profileImage?: string
  department?: string
  studentId?: string
  createdAt?: string
  returnedCount?: number
}

export interface AuthResponse {
  token: string
  userId: string
  name: string
  email: string
  role: string
  profileImage?: string
}

// ─── Item ─────────────────────────────────────────────────────────────────────

export type ItemType = 'LOST' | 'FOUND'
export type ItemStatus = 'ACTIVE' | 'MATCHED' | 'IN_VERIFICATION' | 'RETURNED' | 'CLOSED' | 'FLAGGED' | 'PENDING_RETURN_APPROVAL'

export interface Item {
  id: string
  reporterId: string
  reporterName: string
  reporterImage?: string
  type: ItemType
  title: string
  description?: string
  category?: string
  objectType?: string
  color?: string
  brand?: string
  locationId?: string
  locationName?: string
  dateTime?: string
  images: string[]
  status: ItemStatus
  extractedKeywords?: string[]
  attributes?: Record<string, string>
  flagged?: boolean
  returnRequestedTo?: string
  createdAt: string
  updatedAt?: string
}

export interface AnalysisResult {
  category?: string
  objectType?: string
  color?: string
  brand?: string
  keywords?: string[]
  title?: string
}

export interface CreateItemRequest {
  type: ItemType
  title: string
  description?: string
  category?: string
  objectType?: string
  color?: string
  brand?: string
  locationId?: string
  locationName?: string
  dateTime?: string
  images?: string[]
  attributes?: Record<string, string>
}

// ─── Match ────────────────────────────────────────────────────────────────────

export type MatchStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'IN_VERIFICATION' | 'VERIFIED' | 'RETURNED'
export type MatchClassification = 'Strong Match' | 'Possible Match' | 'Weak Match'

export interface Match {
  id: string
  lostItem: Item
  foundItem: Item
  score: number
  classification: MatchClassification
  scoreBreakdown: Record<string, number>
  reasons: string[]
  status: MatchStatus
  createdAt: string
}

// ─── Conversation / Chat ──────────────────────────────────────────────────────

export type MessageType = 'TEXT' | 'VERIFICATION_REQUEST' | 'VERIFICATION_RESPONSE' | 'SYSTEM'

export interface Message {
  id: string
  conversationId: string
  senderId: string
  senderName?: string
  senderImage?: string
  content: string
  type: MessageType
  readAt?: string
  createdAt: string
}

export interface ParticipantInfo {
  id: string
  name: string
  profileImage?: string
}

export interface Conversation {
  id: string
  participants: ParticipantInfo[]
  matchId?: string
  itemId?: string
  lastMessage?: string
  lastMessageAt?: string
  unreadCount: number
  createdAt: string
  item?: Item
  match?: Match
}

// ─── Notification ─────────────────────────────────────────────────────────────

export type NotificationType =
  | 'MATCH_FOUND'
  | 'NEW_MESSAGE'
  | 'VERIFICATION_REQUEST'
  | 'VERIFICATION_ACCEPTED'
  | 'VERIFICATION_REJECTED'
  | 'ITEM_RETURNED'
  | 'STATUS_CHANGE'
  | 'RETURN_REQUEST'

export interface Notification {
  id: string
  type: NotificationType
  title: string
  message: string
  read: boolean
  metadata?: Record<string, string>
  createdAt: string
}

// ─── Location ─────────────────────────────────────────────────────────────────

export interface Location {
  id: string
  name: string
  description?: string
  nearbyLocationIds?: string[]
  active: boolean
}

// ─── Admin ────────────────────────────────────────────────────────────────────

export interface AdminStats {
  totalUsers: number
  activeLostItems: number
  activeFoundItems: number
  totalMatches: number
  returnedItems: number
  pendingVerification: number
  flaggedItems: number
  successfulMatches: number
}

export interface AdminUserResponse {
  id: string
  name: string
  email: string
  role: string
  department?: string
  studentId?: string
  profileImage?: string
}

// ─── API ──────────────────────────────────────────────────────────────────────

export interface Page<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
  first: boolean
  last: boolean
}
