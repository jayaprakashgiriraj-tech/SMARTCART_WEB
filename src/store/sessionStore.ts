import type { ApiUser } from '../types'

const TOKEN_STORAGE_KEY = 'smartcart_auth_token'
const EXPIRES_STORAGE_KEY = 'smartcart_auth_expires_at'
const USER_STORAGE_KEY = 'smartcart_auth_user'

export const sessionStore = {
  getToken(): string | null {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY)
  },

  getExpiresAt(): string | null {
    return window.localStorage.getItem(EXPIRES_STORAGE_KEY)
  },

  isExpired(): boolean {
    const expiresAt = this.getExpiresAt()
    if (!expiresAt) return false
    const parsed = Date.parse(expiresAt.replace(' ', 'T'))
    return Number.isFinite(parsed) && parsed <= Date.now()
  },

  setSession(token: string, user: ApiUser, expiresAt?: string): void {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token)
    window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user))
    if (expiresAt) {
      window.localStorage.setItem(EXPIRES_STORAGE_KEY, expiresAt)
    } else {
      window.localStorage.removeItem(EXPIRES_STORAGE_KEY)
    }
  },

  updateUser(user: ApiUser): void {
    window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user))
  },

  getUser(): ApiUser | null {
    const raw = window.localStorage.getItem(USER_STORAGE_KEY)
    if (!raw) return null
    try {
      return JSON.parse(raw) as ApiUser
    } catch {
      return null
    }
  },

  clear(): void {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY)
    window.localStorage.removeItem(EXPIRES_STORAGE_KEY)
    window.localStorage.removeItem(USER_STORAGE_KEY)
  },
}
