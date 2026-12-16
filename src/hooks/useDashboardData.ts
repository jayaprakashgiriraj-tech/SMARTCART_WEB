import { useCallback, useEffect, useState } from 'react'
import { dashboardService, extractApiError } from '../services'
import type {
  ApiCategory,
  ApiProduct,
  CartListResponse,
  HomeStatsResponse,
  PriceAlertItem,
  SavedComparisonItem,
  UserPreferences,
  WishlistItem,
} from '../types'
import { useAuth } from './useAuth'

interface DashboardState {
  loading: boolean
  productsLoading: boolean
  error: string | null
  homeStats: HomeStatsResponse | null
  categories: ApiCategory[]
  products: ApiProduct[]
  topPick: ApiProduct | null
  cart: CartListResponse | null
  wishlist: WishlistItem[]
  savedComparisons: SavedComparisonItem[]
  alerts: PriceAlertItem[]
  preferences: UserPreferences | null
}

export function useDashboardData(selectedCategory: string, selectedSubcategory: string) {
  const { user, isAuthenticated } = useAuth()
  const [state, setState] = useState<DashboardState>({
    loading: true,
    productsLoading: false,
    error: null,
    homeStats: null,
    categories: [],
    products: [],
    topPick: null,
    cart: null,
    wishlist: [],
    savedComparisons: [],
    alerts: [],
    preferences: null,
  })

  const loadCore = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }))
    try {
      const [statsRes, catsRes] = await Promise.all([
        dashboardService.getHomeStats(),
        dashboardService.getCategories(),
      ])

      let cart: CartListResponse | null = null
      let wishlist: WishlistItem[] = []
      let savedComparisons: SavedComparisonItem[] = []
      let alerts: PriceAlertItem[] = []
      let preferences: UserPreferences | null = null

      if (isAuthenticated && user?.id) {
        const [cartRes, wishRes, compRes, alertRes, prefRes] = await Promise.allSettled([
          dashboardService.getCart(user.id),
          dashboardService.getWishlist(user.id),
          dashboardService.getSavedComparisons(user.id),
          dashboardService.getPriceAlerts(),
          dashboardService.getPreferences(user.id),
        ])

        if (cartRes.status === 'fulfilled' && cartRes.value.success) {
          cart = cartRes.value
        }
        if (wishRes.status === 'fulfilled' && wishRes.value.success) {
          wishlist = wishRes.value.wishlist
        }
        if (compRes.status === 'fulfilled' && compRes.value.success) {
          savedComparisons = compRes.value.comparisons
        }
        if (alertRes.status === 'fulfilled' && alertRes.value.success) {
          alerts = alertRes.value.alerts
        }
        if (prefRes.status === 'fulfilled' && prefRes.value.success) {
          preferences = prefRes.value.preferences
        }
      }

      setState((prev) => ({
        ...prev,
        loading: false,
        error: null,
        homeStats: statsRes,
        categories: catsRes.categories,
        cart,
        wishlist,
        savedComparisons,
        alerts,
        preferences,
      }))
    } catch (err) {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: extractApiError(err, 'Failed to load SmartCart dashboard.'),
      }))
    }
  }, [isAuthenticated, user?.id])

  const loadProducts = useCallback(async () => {
    setState((prev) => ({ ...prev, productsLoading: true }))
    try {
      const [listRes, recRes] = await Promise.all([
        dashboardService.getProducts({
          category: selectedCategory === 'All' ? undefined : selectedCategory,
          subcategory: selectedSubcategory === 'All' ? undefined : selectedSubcategory,
          limit: 12,
        }),
        dashboardService.getRecommendations({
          category: selectedCategory === 'All' ? undefined : selectedCategory,
          user_id: user?.id,
        }),
      ])

      setState((prev) => ({
        ...prev,
        productsLoading: false,
        products: listRes.products,
        topPick: recRes.top_pick ?? prev.homeStats?.top_recommendation ?? null,
      }))
    } catch {
      setState((prev) => ({ ...prev, productsLoading: false }))
    }
  }, [selectedCategory, selectedSubcategory, user?.id])

  useEffect(() => {
    void loadCore()
  }, [loadCore])

  useEffect(() => {
    void loadProducts()
  }, [loadProducts])

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (!user?.id) return null
      const res = await dashboardService.toggleWishlist(user.id, productId)
      const wishRes = await dashboardService.getWishlist(user.id)
      setState((prev) => ({
        ...prev,
        wishlist: wishRes.success ? wishRes.wishlist : prev.wishlist,
      }))
      return res
    },
    [user?.id],
  )

  return {
    ...state,
    reload: loadCore,
    toggleWishlist,
  }
}
