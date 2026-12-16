export type DecisionTag = 'BUY' | 'CONSIDER' | 'WAIT'

export interface ApiUser {
  id: number
  name: string
  email: string
  profile_photo?: string | null
  created_at?: string
}

export interface ApiCategory {
  id?: number
  name: string
  icon?: string | null
  description?: string | null
  product_count?: number
  subcategories?: string[]
}

export interface ApiProduct {
  id: string
  name: string
  brand: string
  category_name: string
  subcategory: string
  price_text: string
  numeric_price: number
  rating: string
  review_count: number
  stock_quantity: number
  description?: string | null
  specs?: string | null
  battery?: string | null
  call_mic?: string | null
  weight?: string | null
  multipoint?: string | null
  active_nc?: string | null
  app_eq?: string | null
  warranty?: string | null
  value_score: number
  match_score_text?: string | null
  match_percentage: number
  decision_tag: DecisionTag
  best_for?: string | null
  recommendation_summary?: string | null
  image_url?: string | null
  is_available?: boolean
  stock_status?: string
  needs?: string[]
}

export interface PopularSearchItem {
  text: string
  has_trending_icon: boolean
}

export interface TrendingComparison {
  title: string
  product1: string
  product2: string
  key_difference: string
}

export interface HomeStatsResponse {
  status: string
  success: boolean
  app_title: string
  tagline: string
  search_prompt_suggestion: string
  categories: ApiCategory[]
  popular_searches?: PopularSearchItem[]
  top_recommendation?: ApiProduct | null
  trending_comparison?: TrendingComparison | null
  stats: {
    total_products: number
    total_categories: number
  }
}

export interface CategoriesResponse {
  status: string
  success: boolean
  count: number
  categories: ApiCategory[]
}

export interface ProductListResponse {
  status: string
  success: boolean
  count: number
  products: ApiProduct[]
}

export interface RecommendationsResponse {
  status: string
  success: boolean
  category: string
  top_pick: ApiProduct | null
  recommendations: ApiProduct[]
}

export interface CartItem {
  cart_id: number
  quantity: number
  created_at: string
  product_id: string
  name: string
  brand: string
  category_name: string
  price_text: string
  numeric_price: number
  stock_quantity: number
  item_total: number
  is_available: boolean
  stock_status: string
}

export interface CartListResponse {
  status: string
  success: boolean
  total_items: number
  total_amount: number
  formatted_total: string
  cart: CartItem[]
}

export interface WishlistItem extends ApiProduct {
  wishlist_id: number
  price_drop_alert: boolean
  saved_at: string
}

export interface WishlistListResponse {
  status: string
  success: boolean
  count: number
  wishlist: WishlistItem[]
}

export interface SavedComparisonItem {
  comparison_id: number
  comparison_title: string
  summary: string
  created_at: string
  p1_id: string
  p1_name: string
  p1_price: string
  p1_rating: string
  p1_match: number
  p2_id: string
  p2_name: string
  p2_price: string
  p2_rating: string
  p2_match: number
  winner_id: string | null
  winner_name: string | null
}

export interface SavedComparisonsResponse {
  status: string
  success: boolean
  count: number
  comparisons: SavedComparisonItem[]
}

export interface PriceAlertItem {
  product_id: string
  product_name: string
  current_catalog_price: number
  current_catalog_price_text: string
  target_price: number
  target_price_formatted: string
  image_url?: string | null
  is_active: number
  created_at: string
  updated_at?: string | null
}

export interface PriceAlertsListResponse {
  status: string
  success: boolean
  count: number
  alerts: PriceAlertItem[]
}

export interface UserPreferences {
  categories: string[]
  audio_budget: number
  feature_priorities: string[]
  price_drop_alerts: boolean
  new_recommendations: boolean
  use_shopping_history: boolean
  updated_at?: string | null
}

export interface PreferencesResponse {
  status: string
  success: boolean
  user_id: number
  is_default?: boolean
  preferences: UserPreferences
}
