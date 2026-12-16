import axios from 'axios'
import { sessionStore } from '../store'
import type { HomeStatsResponse } from '../types'

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const token = sessionStore.getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = String(error?.config?.url ?? '')
    const isAuthCredentialRoute =
      url.includes('/auth/login.php') ||
      url.includes('/auth/signup.php') ||
      url.includes('/auth/reset_password.php')

    if (error?.response?.status === 401 && !isAuthCredentialRoute) {
      sessionStore.clear()
    }
    return Promise.reject(error)
  },
)

export async function fetchDashboardHealth(): Promise<HomeStatsResponse> {
  const { data } = await apiClient.get<HomeStatsResponse>('/dashboard/home_stats.php')
  return data
}
