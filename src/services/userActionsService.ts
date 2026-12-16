import type {
  CartListResponse,
  PreferencesResponse,
  SavedComparisonsResponse,
  UserPreferences,
  WishlistListResponse,
} from '../types'
import { apiClient } from './apiClient'

export const userActionsService = {
  async getCart(userId: number): Promise<CartListResponse> {
    const { data } = await apiClient.get<CartListResponse>('/cart/list.php', {
      params: { user_id: userId },
    })
    return data
  },

  async addToCart(userId: number, productId: string, quantity = 1) {
    const { data } = await apiClient.post<{
      status: string
      success: boolean
      message: string
    }>('/cart/add.php', { user_id: userId, product_id: productId, quantity })
    return data
  },

  async removeFromCart(userId: number, productId: string) {
    const { data } = await apiClient.post<{
      status: string
      success: boolean
      message: string
    }>('/cart/remove.php', { user_id: userId, product_id: productId })
    return data
  },

  async getWishlist(userId: number): Promise<WishlistListResponse> {
    const { data } = await apiClient.get<WishlistListResponse>('/wishlist/list.php', {
      params: { user_id: userId },
    })
    return data
  },

  async toggleWishlist(userId: number, productId: string) {
    const { data } = await apiClient.post<{
      status: string
      success: boolean
      is_wishlisted: boolean
      message: string
      product_id: string
    }>('/wishlist/toggle.php', { user_id: userId, product_id: productId })
    return data
  },

  async getSavedComparisons(userId: number): Promise<SavedComparisonsResponse> {
    const { data } = await apiClient.get<SavedComparisonsResponse>('/comparisons/saved.php', {
      params: { user_id: userId },
    })
    return data
  },

  async saveComparison(params: {
    user_id: number
    prod1: string
    prod2: string
    title?: string
  }) {
    const { data } = await apiClient.post<{
      status: string
      success: boolean
      message: string
      comparison_id: number
      summary: string
    }>('/comparisons/save.php', params)
    return data
  },

  async removeComparison(userId: number, comparisonId: number) {
    const { data } = await apiClient.post<{
      status: string
      success: boolean
      message: string
    }>('/comparisons/remove.php', { user_id: userId, comparison_id: comparisonId })
    return data
  },

  async getPreferences(userId: number): Promise<PreferencesResponse> {
    const { data } = await apiClient.get<PreferencesResponse>('/preferences/get.php', {
      params: { user_id: userId },
    })
    return data
  },

  async savePreferences(userId: number, prefs: UserPreferences): Promise<PreferencesResponse> {
    const { data } = await apiClient.post<PreferencesResponse>('/preferences/save.php', {
      user_id: userId,
      categories: prefs.categories,
      audio_budget: prefs.audio_budget,
      feature_priorities: prefs.feature_priorities,
      price_drop_alerts: prefs.price_drop_alerts,
      new_recommendations: prefs.new_recommendations,
      use_shopping_history: prefs.use_shopping_history,
    })
    return data
  },
}
