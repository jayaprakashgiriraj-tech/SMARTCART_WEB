import axios, { AxiosError } from 'axios'

export const ML_BASE_URL = import.meta.env.VITE_ML_BASE_URL || '/ml'

export const mlClient = axios.create({
  baseURL: ML_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

export function extractMlError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<{ detail?: string; message?: string; error?: string }>
    const detail = axiosErr.response?.data?.detail || axiosErr.response?.data?.message || axiosErr.response?.data?.error
    if (detail) return detail
    if (axiosErr.code === 'ECONNABORTED') return 'ML service request timed out. Please retry.'
    if (!axiosErr.response) {
      return 'SmartCart ML service (port 8000) is unreachable. Start ml_service and click Retry.'
    }
    return `ML service error (HTTP ${axiosErr.response.status})`
  }
  return error instanceof Error ? error.message : 'Unexpected ML service error'
}

export interface MlHealthResponse {
  status: string
  service?: string
  version?: string
  models_loaded?: boolean
  [key: string]: unknown
}

export interface MlSearchProduct {
  id: string
  name: string
  category?: string
  brand?: string
  price?: number | string
  rating?: number
  match_reason?: string
  specs?: string
  image_url?: string
  score?: number
  [key: string]: unknown
}

export interface MlAssistantContext {
  category?: string | null
  budget?: number | null
  priority?: string | null
  current_product?: string | null
}

export interface MlAssistantResponse {
  session_id: string
  reply: string
  intent: string
  recommended_products: MlSearchProduct[]
  active_context: MlAssistantContext
}

export interface MlSearchResponse {
  query: string
  count?: number
  parsed_query?: {
    category?: string | null
    max_budget?: number | null
    brand?: string | null
    purpose?: string | null
    [key: string]: unknown
  }
  results: MlSearchProduct[]
}

export interface MlPriceAnalyticsResponse {
  product_id: string
  product_name?: string
  category?: string
  current_price?: number
  highest_price?: number
  lowest_price?: number
  average_price?: number
  savings_from_peak?: number
  savings_from_peak_percent?: number
  is_all_time_low?: boolean
  movement_status?: string
  forecast?: {
    product_id?: string
    forecast_days?: number
    price_trend?: string
    estimated_range?: string
    disclaimer?: string
  }
  recommendation?: string
  disclaimer?: string
  [key: string]: unknown
}

export interface MlClassifyResponse {
  predicted_category?: string
  category?: string
  confidence?: number
  probabilities?: Record<string, number>
  [key: string]: unknown
}

export interface MlCartItemPayload {
  product_id: string
  quantity?: number
  price?: number
  name?: string
  category?: string
}

export interface MlCartAnalysisResponse {
  total_price?: number
  budget_status?: string
  utilization_pct?: number
  savings_suggestions?: Array<Record<string, unknown>>
  cross_sell_recommendations?: Array<Record<string, unknown>>
  [key: string]: unknown
}

export const mlService = {
  async health(): Promise<MlHealthResponse> {
    const { data } = await mlClient.get<MlHealthResponse>('/api/health')
    return data
  },

  async chat(payload: {
    message: string
    session_id?: string
    user_id?: number
  }): Promise<MlAssistantResponse> {
    const { data } = await mlClient.post<MlAssistantResponse>('/api/assistant/chat', payload)
    return data
  },

  async search(payload: {
    query: string
    user_id?: number
    page?: number
    page_size?: number
  }): Promise<MlSearchResponse> {
    const { data } = await mlClient.post<MlSearchResponse>('/api/search', payload)
    return data
  },

  async autocomplete(q: string): Promise<{ prefix: string; suggestions: string[] }> {
    const { data } = await mlClient.get<{ prefix: string; suggestions: string[] }>('/api/search/autocomplete', {
      params: { q },
    })
    return data
  },

  async getPriceIntelligence(
    productId: string,
    days = 60,
    targetAlertPrice?: number,
  ): Promise<MlPriceAnalyticsResponse> {
    const { data } = await mlClient.get<MlPriceAnalyticsResponse>(
      `/api/prices/${encodeURIComponent(productId)}`,
      {
        params: {
          days,
          ...(targetAlertPrice !== undefined ? { target_alert_price: targetAlertPrice } : {}),
        },
      },
    )
    return data
  },

  async classify(payload: { title: string; description?: string }): Promise<MlClassifyResponse> {
    const { data } = await mlClient.post<MlClassifyResponse>('/api/classify', payload)
    return data
  },

  async analyzeCart(payload: {
    items: MlCartItemPayload[]
    user_budget?: number
  }): Promise<MlCartAnalysisResponse> {
    const { data } = await mlClient.post<MlCartAnalysisResponse>('/api/cart/analyze', payload)
    return data
  },

  async getRecommendations(
    userId: number,
    productId?: string,
    topK = 6,
  ): Promise<Record<string, unknown>> {
    const { data } = await mlClient.get<Record<string, unknown>>(`/api/recommendations/${userId}`, {
      params: {
        top_k: topK,
        ...(productId ? { product_id: productId } : {}),
      },
    })
    return data
  },

  async getMetrics(): Promise<Record<string, unknown>> {
    const { data } = await mlClient.get<Record<string, unknown>>('/api/metrics')
    return data
  },
}
