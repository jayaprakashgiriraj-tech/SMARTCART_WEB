import type { PriceAlertsListResponse } from '../types'
import { apiClient } from './apiClient'

export interface PriceHistoryObservation {
  id?: number
  platform: 'amazon' | 'flipkart' | string
  observed_price: number
  original_price?: number | null
  discount_percent?: string | null
  observation_source?: string
  verification_status?: string
  observed_at: string
}

export interface PriceHistoryResponse {
  status: string
  success: boolean
  history_status?: 'verified_history' | 'insufficient_history' | 'no_history' | string
  message?: string
  product?: {
    id: string
    name: string
    price_text: string
    numeric_price: number
    brand: string
    category_name: string
  }
  history?: PriceHistoryObservation[]
  observation_count?: number
  lowest_price?: number | null
  highest_price?: number | null
}

export interface GetAlertResponse {
  status: string
  success: boolean
  has_alert: boolean
  data: {
    product_id: string
    product_name: string
    target_price: number
    target_price_formatted: string
    current_catalog_price: number
    is_active: number
    created_at: string
  } | null
}

export const priceTrackingService = {
  async getHistory(
    productIdOrName: string,
    platform: 'all' | 'amazon' | 'flipkart' = 'all',
  ): Promise<PriceHistoryResponse> {
    const { data } = await apiClient.get<PriceHistoryResponse>(
      '/price_tracking/history.php',
      {
        params: { product_id: productIdOrName, name: productIdOrName, platform },
      },
    )
    return data
  },

  async listAlerts(): Promise<PriceAlertsListResponse> {
    const { data } = await apiClient.get<PriceAlertsListResponse>(
      '/price_tracking/list_alerts.php',
    )
    return data
  },

  async getAlert(productId: string): Promise<GetAlertResponse> {
    const { data } = await apiClient.get<GetAlertResponse>(
      '/price_tracking/get_alert.php',
      { params: { product_id: productId } },
    )
    return data
  },

  async setAlert(productId: string, targetPrice: number) {
    const { data } = await apiClient.post<{
      status: string
      success: boolean
      message: string
    }>('/price_tracking/set_alert.php', {
      product_id: productId,
      target_price: targetPrice,
    })
    return data
  },

  async removeAlert(productId: string) {
    const { data } = await apiClient.post<{
      status: string
      success: boolean
      message: string
    }>('/price_tracking/remove_alert.php', {
      product_id: productId,
    })
    return data
  },

  async submitObservation(payload: {
    product_id: string
    product_url: string
    observed_price: number
    in_stock?: boolean
    is_prime_offer?: boolean
    coupon_discount_text?: string
  }) {
    const { data } = await apiClient.post<{
      status: string
      success: boolean
      submission_id?: number
      observation_id?: number | null
      platform?: string
      observed_price?: number
      submission_status?: string
      message?: string
    }>('/price_tracking/submit_observation.php', payload)
    return data
  },
}
