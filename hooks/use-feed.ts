import { useCallback, useEffect, useRef, useState } from "react"

export interface FeedRow {
  id: number
  timestamp: string
  method: string
  path: string
  model: string | null
  status_code: number | null
  latency_ms: number | null
  tokens_out: number | null
  tokens_per_sec: number | null
  duration_load_ms: number | null
  duration_prompt_ms: number | null
  duration_eval_ms: number | null
  response_preview: string | null
}

export interface UseFeedReturn {
  data: FeedRow[]
  loading: boolean
  error: string | null
  refresh: () => void
  lastUpdated: Date | null
  isPolling: boolean
  togglePolling: () => void
}

export function useFeed(intervalMs = 2000): UseFeedReturn {
  const [data, setData] = useState<FeedRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tick, setTick] = useState(0)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [isPolling, setIsPolling] = useState(true)

  const intervalRef = useRef<number | null>(null)

  const fetchFeed = useCallback(async () => {
    setLoading(true)

    try {
      const res = await fetch("/api/feed")
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`)
      }

      const json = (await res.json()) as FeedRow[]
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
    fetchFeed()
  }, [tick, isPolling, fetchFeed])

  useEffect(() => {
    if (!isPolling) {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
      return
    }

    intervalRef.current = window.setInterval(() => setTick((t) => t + 1), intervalMs)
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
