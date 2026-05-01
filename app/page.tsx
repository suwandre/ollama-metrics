"use client"

import { EndpointStatusMatrix } from "@/components/endpoint-status-matrix"
import { FeedTable } from "@/components/feed-table"
import { KpiCards } from "@/components/kpi-cards"
import { LatencyByModel } from "@/components/latency-by-model"
import { ModelBreakdown } from "@/components/model-breakdown"
import { RefreshBar } from "@/components/refresh-bar"
import { SystemSnapshot } from "@/components/system-snapshot"
import { TokenStats } from "@/components/token-stats"
import { useFeed } from "@/hooks/use-feed"
import { useMetrics } from "@/hooks/use-metrics"

export default function Page() {
  const {
    data: metrics,
    error: metricsError,
    refresh: refreshMetrics,
    lastUpdated: metricsUpdated,
    isPolling: metricsPolling,
    togglePolling: toggleMetricsPolling,
  } = useMetrics()
  const {
    data: feedRows,
    error: feedError,
    refresh: refreshFeed,
    lastUpdated: feedUpdated,
    isPolling: feedPolling,
    togglePolling: toggleFeedPolling,
  } = useFeed()

  const handleRefresh = () => {
    refreshMetrics()
    refreshFeed()
  }

  const handleTogglePolling = () => {
    toggleMetricsPolling()
    toggleFeedPolling()
  }

  const isPolling = metricsPolling && feedPolling

  const lastUpdated = [metricsUpdated, feedUpdated].filter(Boolean).sort(
    (a, b) => (b as Date).getTime() - (a as Date).getTime()
  )[0] as Date | null

  return (
    <div className="min-h-svh bg-[#050505] p-6 font-mono text-[#00f0ff]">
      <header className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-[#00ff66] shadow-[0_0_6px_rgba(0,255,102,0.6)]"></span>
          <span className="text-xs font-bold uppercase tracking-wider text-[#556677]">
            ollama metrics // live
          </span>
        </div>
        <div className="text-xs text-[#556677]">
          v0.0.1-alpha
        </div>
      </header>

      <div className="mb-4 h-[1px] bg-[#00f0ff]/20"></div>

      <RefreshBar
        onRefresh={handleRefresh}
        onTogglePolling={handleTogglePolling}
        lastUpdated={lastUpdated}
        isPolling={isPolling}
      />

      <SystemSnapshot data={metrics} error={metricsError} />

      {feedError && (
        <div className="mb-4 text-[#ff3333]">Feed error: {feedError}</div>
      )}

      <KpiCards data={metrics} />

      <div className="mt-6 grid grid-cols-4 gap-4">
        <ModelBreakdown breakdown={metrics?.modelBreakdown} />
        <LatencyByModel latency={metrics?.latencyByModel} />
        <TokenStats data={metrics} />
        <EndpointStatusMatrix endpointMatrix={metrics?.endpointMatrix} />
      </div>

      <div className="mt-6">
        <FeedTable rows={feedRows ?? []} />
      </div>
    </div>
  )
}
