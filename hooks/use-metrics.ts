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
}

export function useMetrics(intervalMs = 5000): UseMetricsReturn {
  const [data, setData] = useState<MetricsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tick, setTick] = useState(0)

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
    } catch (err) {
      setError(err instanceof Error ? err.message : "Fetch failed")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchMetrics()
  }, [tick, fetchMetrics])

  useEffect(() => {
    intervalRef.current = window.setInterval(
      () => setTick((t) => t + 1),
      intervalMs
    )
    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current)
      }
    }
  }, [intervalMs])

  const refresh = useCallback(() => setTick((t) => t + 1), [])

  return { data, loading, error, refresh }
}
