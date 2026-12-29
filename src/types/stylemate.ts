export type PhotoType = 'full-body' | 'upper-body' | 'face';

export type RecommendationCategory = 'outfits' | 'hairstyles' | 'footwear' | 'complete-looks';

export type CollectionAccent = 'yellow' | 'coral' | 'sky' | 'lavender' | 'mint';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserPreferences {
  userId: string;
  preferredStyle: string;
  preferredColors: string;
  budgetRange: string;
  preferredOccasions: string;
  clothingPreferences: string;
  updatedAt?: unknown;
}

export interface UploadedImageRecord {
  id: string;
  userId: string;
  fileName: string;
  mimeType: 'image/jpeg' | 'image/jpg' | 'image/png' | 'image/webp';
  sizeBytes: number;
  imageType: PhotoType;
  uploadedAt?: unknown;
}

export interface ColorSuggestion {
  name: string;
  hex: string;
  why: string;
}

export interface OutfitSuggestion {
  title: string;
  top: string;
  bottom: string;
  layerOrAlternative: string;
  colors: string;
  occasion: string;
  tip: string;
}

export interface HairstyleSuggestion {
  name: string;
  length: 'Short' | 'Medium' | 'Long' | string;
  styling: string;
  maintenance: string;
}

export interface FootwearSuggestion {
  category: string;
  style: string;
  color: string;
  pairsWith: string;
}

export interface AccessorySuggestion {
  category: string;
  item: string;
  stylingNote: string;
}

export interface CompleteLook {
  lookType: 'Casual Look' | 'Formal Look' | 'Party / Special Occasion Look' | string;
  headline: string;
  clothing: string;
  hairstyle: string;
  footwear: string;
  accessories: string;
  colorStory: string;
}

export interface FashionRecommendation {
  id: string;
  userId: string;
  imageId: string;
  imageType: PhotoType;
  title: string;
  summary: string;
  occasion: string;
  preferredStyle: string;
  budgetEstimate: string;
  observedNotes: string;
  suggestedColors: ColorSuggestion[];
  outfits: OutfitSuggestion[];
  hairstyles: HairstyleSuggestion[];
  footwear: FootwearSuggestion[];
  accessories: AccessorySuggestion[];
  completeLooks: CompleteLook[];
  stylingTips: string[];
  createdAt?: unknown;
}

export interface SavedCollection {
  id: string;
  userId: string;
  name: string;
  description: string;
  colorAccent: CollectionAccent;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SavedCollectionItem {
  id: string;
  userId: string;
  collectionId: string;
  recommendationId: string;
  recommendationTitle: string;
  occasion: string;
  savedAt?: unknown;
}

export interface ActivityEntry {
  id: string;
  userId: string;
  action: 'upload' | 'analyze' | 'save' | 'collection' | 'preferences' | 'delete';
  summary: string;
  createdAt?: unknown;
}

export type AppPage =
  | 'landing'
  | 'login'
  | 'dashboard'
  | 'analyze'
  | 'results'
  | 'wardrobe'
  | 'profile';
