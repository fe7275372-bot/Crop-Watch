export type UserRole = 'admin' | 'user';
export type UserType = 'farmer' | 'vendor' | 'consumer' | 'administrator';
export type VerificationStatus = 'DEMO_DATA' | 'VERIFIED';
export type PriceStatus = 'Price Increased' | 'Price Decreased' | 'Stable Price';
export type ProductUnit = 'per kilo' | 'per sack' | 'per piece';
export type SubmissionStatus = 'pending' | 'approved' | 'rejected';
export type PostStatus = 'published' | 'unpublished';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  userType: UserType;
  municipality: string;
  phone: string;
  bio: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  updatedAt: string;
}

export interface Market {
  id: string;
  name: string;
  municipality: string;
  province: string;
  address: string;
  marketDays: string;
  contactInfo: string;
  isActive: boolean;
  updatedAt: string;
}

export interface Product {
  id: string;
  name: string;
  categoryId: string;
  categoryName: string;
  unit: ProductUnit;
  description: string;
  imageUrl: string;
  isAvailable: boolean;
  isFeatured: boolean;
  isPopular: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MarketPrice {
  id: string;
  productId: string;
  productName: string;
  categoryId: string;
  categoryName: string;
  marketId: string;
  marketName: string;
  currentPrice: number;
  minPrice: number;
  maxPrice: number;
  previousPrice: number;
  unit: ProductUnit;
  dateUpdated: string;
  priceStatus: PriceStatus;
  verificationStatus: VerificationStatus;
  verifiedBy: string | null;
  verifiedAt: string | null;
  updatedBy: string;
  notes: string;
}

export interface PriceHistoryEntry {
  id: string;
  productId: string;
  productName: string;
  categoryName: string;
  marketId: string;
  marketName: string;
  price: number;
  minPrice: number;
  maxPrice: number;
  unit: ProductUnit;
  recordedDate: string;
  periodType: 'daily' | 'weekly' | 'monthly';
  verificationStatus: VerificationStatus;
  recordedBy: string;
}

export interface ProductPost {
  id: string;
  title: string;
  productId: string;
  productName: string;
  categoryId: string;
  categoryName: string;
  marketId: string;
  marketName: string;
  price: number;
  unit: ProductUnit;
  imageUrl: string;
  summary: string;
  content: string;
  status: PostStatus;
  verificationStatus: VerificationStatus;
  authorName: string;
  createdAt: string;
  updatedAt: string;
}

export interface PriceSubmission {
  id: string;
  userId: string;
  userName: string;
  userType: UserType;
  productId: string;
  productName: string;
  marketId: string;
  marketName: string;
  suggestedPrice: number;
  minPrice: number;
  maxPrice: number;
  unit: ProductUnit;
  observedDate: string;
  notes: string;
  status: SubmissionStatus;
  adminNote: string;
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  details: string;
  timestamp: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  municipality: string;
  subject: string;
  message: string;
  status: 'unread' | 'read';
  createdAt: string;
}

export interface CropWatchSnapshot {
  categories: Category[];
  markets: Market[];
  products: Product[];
  marketPrices: MarketPrice[];
  priceHistory: PriceHistoryEntry[];
  productPosts: ProductPost[];
}
