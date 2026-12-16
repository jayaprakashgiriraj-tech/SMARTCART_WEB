export { API_BASE_URL, apiClient, fetchDashboardHealth } from './apiClient'
export {
  authService,
  extractApiError,
  type AuthApiResponse,
  type ProfileApiResponse,
} from './authService'
export {
  catalogService,
  type AiCompareMatrixRow,
  type AiCompareResponse,
  type CompareStoresResponse,
  type DatasetComparePricesResponse,
  type DatasetStoreOffer,
  type DiscoverResponse,
  type MatchConfidence,
  type ProductDetailResponse,
  type ReviewAnalyzerResponse,
  type SearchResponse,
  type StoreOffer,
  type WhyThisFitsResponse,
} from './catalogService'
export { dashboardService } from './dashboardService'
export {
  priceTrackingService,
  type GetAlertResponse,
  type PriceHistoryObservation,
  type PriceHistoryResponse,
} from './priceTrackingService'
export {
  mlClient,
  ML_BASE_URL,
  mlService,
  extractMlError,
  type MlAssistantContext,
  type MlAssistantResponse,
  type MlCartAnalysisResponse,
  type MlCartItemPayload,
  type MlClassifyResponse,
  type MlHealthResponse,
  type MlPriceAnalyticsResponse,
  type MlSearchProduct,
  type MlSearchResponse,
} from './mlService'
export { profileService } from './profileService'
export { userActionsService } from './userActionsService'
