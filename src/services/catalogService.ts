import type {
  ApiCategory,
  ApiProduct,
  CategoriesResponse,
  ProductListResponse,
} from '../types'
import { apiClient } from './apiClient'

export interface DiscoverResponse {
  status: string
  success: boolean
  selected_need: string
  available_needs: string[]
  count: number
  products: ApiProduct[]
}

export interface SearchResponse {
  status: string
  success: boolean
  message?: string
  count: number
  query: string
  category: string
  max_price: number | null
  sort_by?: string
  products: ApiProduct[]
}

export interface ProductDetailResponse {
  status: string
  success: boolean
  product: ApiProduct & {
    ai_review_snapshot?: {
      sample_count: number
      sample_period: string
      positive_pct: number
      neutral_pct: number
      negative_pct: number
      ai_summary: string
      pros: string[]
      cons: string[]
    } | null
    similar_products?: Array<{
      id: string
      name: string
      brand: string
      price_text: string
      rating: string
      match_percentage: number
    }>
  }
}

export interface StoreOffer {
  store_name?: string
  short_name?: string
  product_title?: string
  title?: string
  price: number
  price_formatted?: string
  original_price?: number | null
  discount_percent?: string | null
  is_cheapest?: boolean
  rating?: string | null
  ratings_count?: string | null
  delivery?: string | null
  seller?: string | null
  offer?: string | null
  buy_url?: string
  url?: string
  in_stock?: boolean
}

export type MatchConfidence =
  | 'EXACT'
  | 'PROBABLE'
  | 'VARIANT_MISMATCH'
  | 'UNMATCHED'
  | string

export interface DatasetStoreOffer {
  available: boolean
  store_name?: string
  short_name?: string
  data_source?: string
  price_source?: string
  match_confidence?: MatchConfidence
  platform_item_id?: string | null
  product_title?: string | null
  brand?: string | null
  price: number | null
  currency?: string | null
  price_formatted?: string | null
  original_price?: number | null
  original_price_formatted?: string | null
  discount_percent?: string | null
  is_cheapest?: boolean
  rating?: string | null
  ratings_count?: string | null
  delivery?: string | null
  seller?: string | null
  in_stock: boolean
  stock_status?: string | null
  offer?: string | null
  buy_url?: string | null
  product_url?: string | null
  url_valid?: boolean
  is_direct_url?: boolean
  image_url?: string | null
  last_database_update?: string | null
  last_synced_at?: string | null
  observed_at?: string | null
  freshness_status?: 'recent' | 'older' | string | null
  timestamp_note?: string | null
  is_stale?: boolean
}

export interface DatasetComparePricesResponse {
  status: string
  success?: boolean
  price_source?: string
  comparison_available: boolean
  match_confidence: MatchConfidence
  match_status?: string
  match_reason?: string | null
  message?: string
  dataset_updated_at?: string | null
  timestamp_note?: string | null
  product?: {
    id: string
    name: string
    brand?: string
    base_price?: number
  }
  comparison?: {
    comparison_available?: boolean
    match_confidence?: MatchConfidence
    match_status?: string
    cheaper_store?: string | null
    lowest_price?: number | null
    lowest_price_formatted?: string | null
    savings?: number | null
    savings_formatted?: string | null
    savings_percent?: number | null
    verdict?: string | null
    stores?: {
      amazon?: DatasetStoreOffer | null
      flipkart?: DatasetStoreOffer | null
    }
  }
  stores?: {
    amazon?: DatasetStoreOffer | null
    flipkart?: DatasetStoreOffer | null
  }
}

export interface CompareStoresResponse {
  status?: string
  success: boolean
  product?: {
    id: string
    name: string
    brand: string
    base_price: number
  }
  comparison?: {
    cheaper_store?: string
    savings?: number
    savings_formatted?: string
    verdict?: string
    stores?: {
      amazon?: StoreOffer | null
      flipkart?: StoreOffer | null
    }
  }
  amazon?: StoreOffer | null
  flipkart?: StoreOffer | null
  message?: string
}

export interface AiCompareMatrixRow {
  label: string
  value1: string
  value2: string
  is_highlighted: boolean
  winner_column: number | null
}

export interface AiCompareResponse {
  status: string
  success: boolean
  product1: {
    id: string
    name: string
    brand: string
    price: string
    numeric_price: number
    match_percentage: number
    rating: string
  }
  product2: {
    id: string
    name: string
    brand: string
    price: string
    numeric_price: number
    match_percentage: number
    rating: string
  }
  winner: {
    id: string
    name: string
    best_for: string
  }
  ai_summary: string
  comparison_matrix: AiCompareMatrixRow[]
}

export interface WhyThisFitsResponse {
  status: string
  success: boolean
  product: {
    id: string
    name: string
    brand: string
    price: string
    match_percentage: number
    value_score: number
  }
  ai_fit_reasons: {
    headline: string
    budget_fit: string
    use_case_fit: string
    routine_fit: string
  }
  pros: string[]
  cons: string[]
  alternative_product: {
    id: string
    name: string
    brand: string
    price_text: string
    rating: string
    match_percentage: number
  } | null
}

export interface ReviewAnalyzerResponse {
  status: string
  success: boolean
  product: {
    id: string
    name: string
    brand: string
    rating: string
    review_count: number
  }
  dataset_info: {
    dataset_label: string
    sample_reviews_count: number
    sample_period: string
  }
  rating_breakdown: {
    overall_rating: string
    star_breakdown: Array<{
      star: string
      count: number
      progress: number
    }>
  }
  ai_summary: string
  sentiment_analysis: {
    positive_percentage: number
    neutral_percentage: number
    negative_percentage: number
    positive_label: string
    neutral_label: string
    negative_label: string
  }
  pros: string[]
  cons: string[]
}

export interface AiStorePriceSnapshot {
  available: boolean
  price: number | null
  price_formatted: string
  product_url: string | null
  last_synced_at: string | null
  is_stale: boolean
  in_stock: boolean
  data_source: string
}

export interface AiProductStorePrices {
  amazon: AiStorePriceSnapshot
  flipkart: AiStorePriceSnapshot
  match_confidence?: string
  comparison_available?: boolean
}

export interface AiSearchFilters {
  category?: string | null
  brand?: string | null
  min_price?: number | null
  max_price?: number | null
  keywords?: string[]
  preferences?: string[]
  summary?: string | null
}

export interface AiSearchProductItem extends ApiProduct {
  store_prices?: AiProductStorePrices
}

export interface AiSearchResponse {
  status: string
  success: boolean
  query: string
  ai_used?: boolean
  fallback_used?: boolean
  parsed_filters?: AiSearchFilters
  products: AiSearchProductItem[]
  total_count: number
  page: number
  page_size: number
  total_pages: number
  has_more: boolean
  next_page: number | null
  error?: string
  message?: string
}

export interface AiChatResponse {
  status: string
  success?: boolean
  reply: string
  ai_used?: boolean
  fallback_used?: boolean
  recommended_products?: Array<{
    id?: string
    name: string
    price?: number | string
    rating?: number
    match_reason?: string
  }>
  message?: string
}

const DATASET_CACHE_TTL_MS = 5 * 60 * 1000
const datasetComparisonCache = new Map<
  string,
  { data: DatasetComparePricesResponse; timestamp: number }
>()
const datasetInFlightRequests = new Map<string, Promise<DatasetComparePricesResponse>>()

export function getDatasetCacheKey(productId: string): string {
  return `dataset:${productId.trim()}`
}

export function clearDatasetComparisonCache(): void {
  datasetComparisonCache.clear()
}

export const catalogService = {
  async getCategories(): Promise<ApiCategory[]> {
    const { data } = await apiClient.get<CategoriesResponse>('/products/categories.php')
    return data.categories ?? []
  },

  async listAllProducts(limit = 100): Promise<ApiProduct[]> {
    const { data } = await apiClient.get<ProductListResponse>('/products/list.php', {
      params: { limit },
    })
    return data.products ?? []
  },

  async discover(params: { need?: string; search?: string }): Promise<DiscoverResponse> {
    const { data } = await apiClient.get<DiscoverResponse>('/products/discover.php', {
      params,
    })
    return data
  },

  async search(params: {
    query?: string
    category?: string
    max_price?: number
    sort_by?: string
    user_id?: number
  }): Promise<SearchResponse> {
    const { data } = await apiClient.post<SearchResponse>('/products/search.php', params)
    return data
  },

  async getProductDetail(idOrName: string): Promise<ProductDetailResponse> {
    const { data } = await apiClient.get<ProductDetailResponse>('/products/detail.php', {
      params: { id: idOrName },
    })
    return data
  },

  async getProductDetailByName(name: string): Promise<ProductDetailResponse> {
    const { data } = await apiClient.get<ProductDetailResponse>('/products/detail.php', {
      params: { name },
    })
    return data
  },

  async compareDatasetPrices(
    productId: string,
    source: string = 'dataset',
  ): Promise<DatasetComparePricesResponse> {
    const cleanId = productId.trim()
    const cacheKey = getDatasetCacheKey(cleanId)
    const now = Date.now()
    const cached = datasetComparisonCache.get(cacheKey)
    if (cached && now - cached.timestamp < DATASET_CACHE_TTL_MS) {
      return cached.data
    }

    const inFlight = datasetInFlightRequests.get(cacheKey)
    if (inFlight) {
      return inFlight
    }

    const requestPromise = (async () => {
      try {
        const { data } = await apiClient.get<DatasetComparePricesResponse>(
          '/integrations/compare_prices.php',
          {
            params: { product_id: cleanId, source },
          },
        )
        datasetComparisonCache.set(cacheKey, { data, timestamp: Date.now() })
        return data
      } catch (err: unknown) {
        // 404 DATASET_OFFERS_UNAVAILABLE is an expected valid backend response for no-offer items
        const axiosResp = (err as { response?: { status?: number; data?: DatasetComparePricesResponse } })?.response
        if (axiosResp?.status === 404 && axiosResp.data) {
          datasetComparisonCache.set(cacheKey, { data: axiosResp.data, timestamp: Date.now() })
          return axiosResp.data
        }
        throw err
      } finally {
        datasetInFlightRequests.delete(cacheKey)
      }
    })()

    datasetInFlightRequests.set(cacheKey, requestPromise)
    return requestPromise
  },

  async aiSearch(params: {
    query: string
    page?: number
    page_size?: number
    sort_by?: string
    filters?: AiSearchFilters | null
  }): Promise<AiSearchResponse> {
    const { data } = await apiClient.post<AiSearchResponse>('/ai/search.php', {
      query: params.query,
      sort_by: params.sort_by ?? 'match',
      page: params.page ?? 1,
      page_size: params.page_size ?? 25,
      ...(params.filters ? { filters: params.filters } : {}),
    })
    return data
  },

  async aiChat(message: string): Promise<AiChatResponse> {
    const { data } = await apiClient.post<AiChatResponse>('/ai/chat.php', {
      message,
    })
    return data
  },

  async compareStores(productIdOrName: string): Promise<CompareStoresResponse> {
    const { data } = await apiClient.get<CompareStoresResponse>('/products/compare_stores.php', {
      params: { product_id: productIdOrName, product_name: productIdOrName },
    })
    return data
  },

  async aiCompare(prod1: string, prod2: string): Promise<AiCompareResponse> {
    const { data } = await apiClient.get<AiCompareResponse>('/ai/compare.php', {
      params: { prod1, prod2 },
    })
    return data
  },

  async whyThisFits(productIdOrName: string, budget?: number): Promise<WhyThisFitsResponse> {
    const isId = /^[a-z0-9_]+$/i.test(productIdOrName) && productIdOrName.includes('_')
    const { data } = await apiClient.get<WhyThisFitsResponse>('/ai/why_this_fits.php', {
      params: {
        ...(isId ? { product_id: productIdOrName } : { name: productIdOrName }),
        ...(budget ? { budget } : {}),
      },
    })
    return data
  },

  async reviewAnalyzer(productIdOrName: string): Promise<ReviewAnalyzerResponse> {
    const isId = /^[a-z0-9_]+$/i.test(productIdOrName) && productIdOrName.includes('_')
    const { data } = await apiClient.get<ReviewAnalyzerResponse>('/ai/review_analyzer.php', {
      params: isId ? { product_id: productIdOrName } : { name: productIdOrName },
    })
    return data
  },
}
