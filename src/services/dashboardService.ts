import type {
  CartListResponse,
  CategoriesResponse,
  HomeStatsResponse,
  PreferencesResponse,
  PriceAlertsListResponse,
  ProductListResponse,
  RecommendationsResponse,
  SavedComparisonsResponse,
  WishlistListResponse,
} from '../types'
import { apiClient } from './apiClient'

export const dashboardService = {
  async getHomeStats(): Promise<HomeStatsResponse> {
    const { data } = await apiClient.get<HomeStatsResponse>('/dashboard/home_stats.php')
    return data
  },

  async getCategories(): Promise<CategoriesResponse> {
    const { data } = await apiClient.get<CategoriesResponse>('/products/categories.php')
    return data
  },

  async getProducts(params?: {
    category?: string
    subcategory?: string
    limit?: number
  }): Promise<ProductListResponse> {
    const { data } = await apiClient.get<ProductListResponse>('/products/list.php', {
      params,
    })
    return data
  },

  async getRecommendations(params?: {
    category?: string
    user_id?: number
  }): Promise<RecommendationsResponse> {
    const { data } = await apiClient.get<RecommendationsResponse>(
      '/products/recommendations.php',
      { params },
    )
    return data
  },

  async getCart(userId: number): Promise<CartListResponse> {
    const { data } = await apiClient.get<CartListResponse>('/cart/list.php', {
      params: { user_id: userId },
    })
    return data
  },

  async getWishlist(userId: number): Promise<WishlistListResponse> {
    const { data } = await apiClient.get<WishlistListResponse>('/wishlist/list.php', {
      params: { user_id: userId },
    })
    return data
  },

  async toggleWishlist(userId: number, productId: string): Promise<{ is_wishlisted: boolean; message: string }> {
    const { data } = await apiClient.post<{
      success: boolean
      is_wishlisted: boolean
      message: string
    }>('/wishlist/toggle.php', {
      user_id: userId,
      product_id: productId,
    })
    return data
  },

  async getSavedComparisons(userId: number): Promise<SavedComparisonsResponse> {
    const { data } = await apiClient.get<SavedComparisonsResponse>(
      '/comparisons/saved.php',
      { params: { user_id: userId } },
    )
    return data
  },

  async getPriceAlerts(): Promise<PriceAlertsListResponse> {
    const { data } = await apiClient.get<PriceAlertsListResponse>(
      '/price_tracking/list_alerts.php',
    )
    return data
  },

  async getPreferences(userId: number): Promise<PreferencesResponse> {
    const { data } = await apiClient.get<PreferencesResponse>('/preferences/get.php', {
      params: { user_id: userId },
    })
    return data
  },
}
