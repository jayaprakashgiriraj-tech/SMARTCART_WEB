import axios from 'axios'
import type { ApiUser } from '../types'
import { apiClient } from './apiClient'

export interface AuthApiResponse {
  status?: string
  success: boolean
  message: string
  user?: ApiUser
  token?: string
  expires_at?: string
}

export interface ProfileApiResponse {
  success: boolean
  message?: string
  profile?: {
    name: string
    email: string
    profile_photo: string | null
    photo_url: string | null
  }
}

export function extractApiError(error: unknown, fallback = 'Request failed. Please try again.'): string {
  if (axios.isAxiosError(error)) {
    const serverMsg = (error.response?.data as { message?: string } | undefined)?.message
    if (serverMsg && typeof serverMsg === 'string') {
      return serverMsg
    }
    if (error.code === 'ECONNABORTED') {
      return 'Request timed out. Check that Apache and MySQL are running.'
    }
    if (!error.response) {
      return 'Cannot reach SmartCart backend. Verify Apache is running on localhost.'
    }
  }
  return error instanceof Error ? error.message : fallback
}

export const authService = {
  async login(email: string, password: string): Promise<AuthApiResponse> {
    const { data } = await apiClient.post<AuthApiResponse>('/auth/login.php', {
      email: email.trim(),
      password,
    })
    return data
  },

  async signup(name: string, email: string, password: string): Promise<AuthApiResponse> {
    const { data } = await apiClient.post<AuthApiResponse>('/auth/signup.php', {
      name: name.trim(),
      email: email.trim(),
      password,
    })
    return data
  },

  async resetPassword(email: string, newPassword: string): Promise<AuthApiResponse> {
    const { data } = await apiClient.post<AuthApiResponse>('/auth/reset_password.php', {
      email: email.trim(),
      new_password: newPassword,
    })
    return data
  },

  async logout(): Promise<AuthApiResponse> {
    const { data } = await apiClient.post<AuthApiResponse>('/auth/logout.php')
    return data
  },

  async getProfile(email: string): Promise<ProfileApiResponse> {
    const { data } = await apiClient.get<ProfileApiResponse>('/auth/profile.php', {
      params: { email: email.trim() },
    })
    return data
  },
}
