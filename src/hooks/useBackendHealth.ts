import { useEffect, useState } from 'react'
import { fetchDashboardHealth } from '../services'
import type { HomeStatsResponse } from '../types'

interface BackendHealthState {
  loading: boolean
  data: HomeStatsResponse | null
  error: string | null
}

export function useBackendHealth(): BackendHealthState {
  const [state, setState] = useState<BackendHealthState>({
    loading: true,
    data: null,
    error: null,
  })

  useEffect(() => {
    let active = true

    fetchDashboardHealth()
      .then((data) => {
        if (!active) return
        setState({ loading: false, data, error: null })
      })
      .catch((err: unknown) => {
        if (!active) return
        const message =
          err instanceof Error ? err.message : 'Unable to reach PHP backend'
        setState({ loading: false, data: null, error: message })
      })

    return () => {
      active = false
    }
  }, [])

  return state
}
