import type { ApiUser } from '../types'
import { apiClient } from './apiClient'

export const profileService = {
  async updateProfile(email: string, name: string) {
    const { data } = await apiClient.post<{
      success: boolean
      message: string
      user?: ApiUser
    }>('/auth/update_profile.php', {
      email: email.trim(),
      name: name.trim(),
    })
    return data
  },

  async uploadProfilePhoto(email: string, file: File) {
    const formData = new FormData()
    formData.append('email', email.trim())
    formData.append('profile_image', file)

    const { data } = await apiClient.post<{
      success: boolean
      message: string
      profile_photo?: string
      photo_url?: string
    }>('/auth/upload_profile.php', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return data
  },
}
