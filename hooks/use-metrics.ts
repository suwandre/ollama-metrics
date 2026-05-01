import { useCallback, useEffect, useRef, useState } from "react"

export interface MetricsData {
  totalRequests: number
  successRate: number
  avgLatencyMs: number
  activeRequests: number
  avgTokensPerRequest: number
  tokensPerSecond: number
  modelBreakdown: { model: string; count: number; percentage: number }[]
  latencyByModel: {
    model: string
    avg: number
    median: number | null
    p95: number | null
  }[]
  endpointMatrix: {
    path: string
    count: number
    s200: number
    s400: number
    s500: number
  }[]
  statusDistribution: { status: string; count: number }[]
  activeModels: { model: string }[]
}

export interface UseMetricsReturn {
  data: MetricsData | null
  loading: boolean
  error: string | null
  refresh: () => void
  lastUpdated: Date | null
  isPolling: boolean
  togglePolling: () => void
}

export function useMetrics(intervalMs = 2000): UseMetricsReturn {
  const [data, setData] = useState<MetricsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tick, setTick] = useState(0)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [isPolling, setIsPolling] = useState(true)

  const intervalRef = useRef<number | null>(null)

  const fetchMetrics = useCallback(async () => {
    setLoading(true)

    try {
      const res = await fetch("/api/metrics")
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`)
      }

      const json = (await res.json()) as MetricsData
      setData(json)
      setError(null)
      setLastUpdated(new Date())
    } catch (err) {
      setError(err instanceof Error ? err.message : "Fetch failed")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!isPolling) return
    const id = setTimeout(() => fetchMetrics(), 0)
    return () => clearTimeout(id)
  }, [tick, isPolling, fetchMetrics])

  useEffect(() => {
    if (!isPolling) {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
      return
    }

    intervalRef.current = window.setInterval(
      () => setTick((t) => t + 1),
      intervalMs
    )
    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isPolling, intervalMs])

  const refresh = useCallback(() => setTick((t) => t + 1), [])
  const togglePolling = useCallback(() => setIsPolling((p) => !p), [])

  return { data, loading, error, refresh, lastUpdated, isPolling, togglePolling }
}
