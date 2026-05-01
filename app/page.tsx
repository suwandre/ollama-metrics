import { EndpointStatusMatrix } from "@/components/endpoint-status-matrix"
import { FeedTable } from "@/components/feed-table"
import { KpiCards } from "@/components/kpi-cards"
import { LatencyByModel } from "@/components/latency-by-model"
import { ModelBreakdown } from "@/components/model-breakdown"
import { SystemSnapshot } from "@/components/system-snapshot"
import { TokenStats } from "@/components/token-stats"
import { useFeed } from "@/hooks/use-feed"
import { useMetrics } from "@/hooks/use-metrics"

export default function Page() {
  const { data: metrics, error: metricsError } = useMetrics()
  const { data: feedRows, error: feedError } = useFeed()

  return (
    <div className="min-h-svh bg-black p-6 font-mono text-cyan-400">
      <div className="mb-4 text-xs font-bold uppercase tracking-wider text-cyan-400/60">
        ollama metrics // live
      </div>
      <SystemSnapshot data={metrics} error={metricsError} />
      {feedError && (
        <div className="mb-4 text-red-500">Feed error: {feedError}</div>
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
