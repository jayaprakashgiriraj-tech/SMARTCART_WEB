import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { authService } from '../services'
import type { ApiUser } from '../types'
import { sessionStore } from './sessionStore'

export interface AuthContextValue {
  user: ApiUser | null
  token: string | null
  isAuthenticated: boolean
  isInitializing: boolean
  login: (email: string, password: string) => Promise<ApiUser>
  signup: (name: string, email: string, password: string) => Promise<ApiUser>
  logout: () => Promise<void>
  refreshProfile: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<ApiUser | null>(() => {
    if (sessionStore.isExpired()) {
      sessionStore.clear()
      return null
    }
    return sessionStore.getUser()
  })
  const [token, setToken] = useState<string | null>(() => {
    if (sessionStore.isExpired()) return null
    return sessionStore.getToken()
  })
  const [isInitializing, setIsInitializing] = useState(true)

  const refreshProfile = useCallback(async () => {
    const current = sessionStore.getUser()
    if (!current?.email) return
    try {
      const res = await authService.getProfile(current.email)
      if (res.success && res.profile) {
        const updated: ApiUser = {
          ...current,
          name: res.profile.name,
          email: res.profile.email,
          profile_photo: res.profile.photo_url ?? res.profile.profile_photo,
        }
        sessionStore.updateUser(updated)
        setUser(updated)
      }
    } catch {
      // Keep cached user if profile fetch fails transiently
    }
  }, [])

  useEffect(() => {
    const init = async () => {
      if (token && user?.email) {
        await refreshProfile()
      }
      setIsInitializing(false)
    }
    void init()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const login = useCallback(async (email: string, password: string) => {
    const res = await authService.login(email, password)
    if (!res.success || !res.token || !res.user) {
      throw new Error(res.message || 'Login failed')
    }
    sessionStore.setSession(res.token, res.user, res.expires_at)
    setToken(res.token)
    setUser(res.user)
    return res.user
  }, [])

  const signup = useCallback(async (name: string, email: string, password: string) => {
    const res = await authService.signup(name, email, password)
    if (!res.success || !res.token || !res.user) {
      throw new Error(res.message || 'Registration failed')
    }
    sessionStore.setSession(res.token, res.user, res.expires_at)
    setToken(res.token)
    setUser(res.user)
    return res.user
  }, [])

  const logout = useCallback(async () => {
    const activeToken = sessionStore.getToken()
    if (activeToken) {
      try {
        await authService.logout()
      } catch {
        // Token may already be expired or revoked; clear local session regardless
      }
    }
    sessionStore.clear()
    setToken(null)
    setUser(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      isInitializing,
      login,
      signup,
      logout,
      refreshProfile,
    }),
    [user, token, isInitializing, login, signup, logout, refreshProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
