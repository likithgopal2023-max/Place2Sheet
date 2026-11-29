export interface PlaceRecord {
  id: string;
  name: string;
  category: string;
  primaryType: string;
  address: string;
  lat: number;
  lng: number;
  rating: number | null;
  userRatingCount: number | null;
  phone: string | null;
  website: string | null;
  businessStatus: string;
  googleMapsUri: string;
  priceLevel: string | null;
  isDemo: boolean;
}

export interface SearchParameters {
  query: string;
  location: string;
  searchType: 'text' | 'nearby';
  radius: number;
  minRating: number;
  category: string;
  openNow: boolean;
}

export interface AIInterpretation extends SearchParameters {
  explanation: string;
  source?: string;
  warning?: string;
}

export interface AIAnalysisResult {
  summary: string;
  observations: string[];
  aiAnswer: string | null;
  suggestedFilters: {
    minRating?: number | null;
    category?: string | null;
    sortBy?: 'rating' | 'userRatingCount' | 'name' | null;
    sortOrder?: 'asc' | 'desc' | null;
    onlyWithWebsite?: boolean | null;
    onlyWithPhone?: boolean | null;
  };
  stats: {
    totalCount: number;
    avgRating: number | null;
    highRatedCount: number;
    withWebsiteCount: number;
    withPhoneCount: number;
    categoryCounts: Record<string, number>;
  };
  isAiGenerated: boolean;
}

export interface SavedSearchRecord {
  id: string;
  userId: string;
  name: string;
  query: string;
  location: string;
  searchType: 'text' | 'nearby';
  radius: number;
  minRating: number;
  category: string;
  openNow: boolean;
  createdAt: string;
}

export interface SearchHistoryRecord {
  id: string;
  userId: string;
  query: string;
  location: string;
  resultCount: number;
  mode: 'demo' | 'live';
  createdAt: string;
}

export interface WorkspaceRecord {
  id: string;
  userId: string;
  name: string;
  query: string;
  location: string;
  notes: string;
  aiSummary: string;
  placeIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  plan: 'Free' | 'Pro' | 'Business';
  searchesThisMonth: number;
  createdAt: string;
}

export type AppRoute =
  | 'landing'
  | 'login'
  | 'signup'
  | 'forgot-password'
  | 'dashboard'
  | 'search'
  | 'saved-searches'
  | 'history'
  | 'workspaces'
  | 'insights'
  | 'usage'
  | 'pricing'
  | 'settings'
  | 'admin';

export type TableColumnKey =
  | 'name'
  | 'category'
  | 'address'
  | 'rating'
  | 'userRatingCount'
  | 'phone'
  | 'website'
  | 'coordinates';
