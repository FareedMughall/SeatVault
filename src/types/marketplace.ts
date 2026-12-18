import { Timestamp } from 'firebase/firestore';

export type PlatformName =
  | 'Claude'
  | 'ChatGPT'
  | 'Midjourney'
  | 'Cursor'
  | 'Perplexity'
  | 'Runway'
  | 'ElevenLabs'
  | 'Gemini';

export type PlatformCategory =
  | 'Reasoning & Chat'
  | 'Coding & IDE'
  | 'Image & Video'
  | 'Audio & Voice'
  | 'Research';

export type ListingType = 'sell' | 'free_gift';
export type ListingStatus = 'active' | 'paused' | 'sold_out';
export type EscrowStatus =
  | 'held_in_escrow'
  | 'active_sharing'
  | 'released'
  | 'disputed'
  | 'refunded';

export type VerifiedLevel = 'standard' | 'id_verified' | 'pro_merchant';
export type SupportedLang = 'en' | 'es' | 'fr' | 'de' | 'ja' | 'ar';
export type SupportedCurrency = 'USD' | 'EUR' | 'GBP' | 'JPY' | 'AED';
export type ForumTopic =
  | 'Price Drops'
  | 'Security & Escrow'
  | 'Free Slot Drops'
  | 'Platform Tips'
  | 'Feature Requests';

export type AppSection =
  | 'marketplace'
  | 'dashboard'
  | 'messages'
  | 'alerts'
  | 'community';

export interface UserProfile {
  uid: string;
  displayName: string;
  photoURL: string;
  verifiedLevel: VerifiedLevel;
  ratingAvg: number;
  ratingCount: number;
  completedTrades: number;
  region: string;
  preferredLang: SupportedLang;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Listing {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerVerified: boolean;
  sellerRating: number;
  platform: PlatformName;
  planName: string;
  category: PlatformCategory;
  listingType: ListingType;
  priceUsd: number;
  retailPriceUsd: number;
  billingCycleDays: number;
  slotsTotal: number;
  slotsAvailable: number;
  rotationIntervalHours: number;
  escrowProtected: boolean;
  description: string;
  region: string;
  status: ListingStatus;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
  isCuratedPreview?: boolean;
}

export interface EscrowOrder {
  id: string;
  listingId: string;
  platform: PlatformName | string;
  planName: string;
  listingType: ListingType;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  sellerName: string;
  amountUsd: number;
  escrowFeeUsd: number;
  escrowStatus: EscrowStatus;
  credentialTokenMask: string;
  rotationCount: number;
  periodDays: number;
  ratedByBuyer: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Conversation {
  id: string;
  listingId: string;
  listingTitle: string;
  platform: string;
  buyerId: string;
  buyerName: string;
  sellerId: string;
  sellerName: string;
  lastMessagePreview: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  body: string;
  createdAt?: Timestamp;
}

export interface Review {
  id: string;
  orderId: string;
  reviewerId: string;
  reviewerName: string;
  targetUserId: string;
  platform: string;
  rating: number;
  comment: string;
  createdAt?: Timestamp;
}

export interface PriceAlert {
  id: string;
  userId: string;
  platform: PlatformName;
  targetMaxPriceUsd: number;
  includeFreeOnly: boolean;
  active: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ForumPost {
  id: string;
  authorId: string;
  authorName: string;
  authorVerified: boolean;
  topic: ForumTopic;
  title: string;
  body: string;
  upvotes: number;
  replyCount: number;
  status: 'published' | 'archived';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ForumReply {
  id: string;
  authorId: string;
  authorName: string;
  authorVerified: boolean;
  body: string;
  createdAt?: Timestamp;
}
