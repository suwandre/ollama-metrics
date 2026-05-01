import { MetricsData } from "@/hooks/use-metrics"

interface SystemSnapshotProps {
  data: MetricsData | null
  error: string | null
}

export function SystemSnapshot({ data, error }: SystemSnapshotProps) {
  if (error) {
    return (
      <div className="mb-4 border border-red-400/30 bg-black px-4 py-3 font-mono text-xs text-red-400">
        SYSTEM ERROR: {error}
      </div>
    )
  }

  const isOnline = data !== null
  const activeModels = data?.activeModels ?? []
  const activeRequests = data?.activeRequests ?? 0
  const totalRequests = data?.totalRequests ?? 0
  const avgLatency = data?.avgLatencyMs ?? 0

  const modelNames = activeModels.slice(0, 3).map((m) => m.model)
  const extraModels = activeModels.length > 3 ? `+${activeModels.length - 3}` : ""

  return (
    <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-2 border border-cyan-400/30 bg-black px-4 py-3 font-mono text-xs">
      <div className="flex items-center gap-2">
        <span
          className={`inline-block h-2 w-2 rounded-full ${isOnline ? "bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.6)]" : "bg-red-400"}`}
        />
        <span className="font-bold uppercase tracking-wider text-emerald-400">
          {isOnline ? "ONLINE" : "OFFLINE"}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span className="uppercase tracking-wider text-cyan-400/60">
          Models
        </span>
        <span className="text-cyan-300">
          {modelNames.length > 0
            ? `${modelNames.join(", ")}${extraModels ? ` ${extraModels}` : ""}`
            : "none"}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span className="uppercase tracking-wider text-cyan-400/60">
          Active
        </span>
        <span
          className={`font-bold tabular-nums ${activeRequests > 0 ? "text-yellow-400" : "text-cyan-400/60"}`}
        >
          {activeRequests}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span className="uppercase tracking-wider text-cyan-400/60">
          Total
        </span>
        <span className="font-bold tabular-nums text-cyan-400">
          {totalRequests.toLocaleString()}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span className="uppercase tracking-wider text-cyan-400/60">
          Avg Latency
        </span>
        <span className="font-bold tabular-nums text-cyan-400">
          {avgLatency}ms
        </span>
      </div>
    </div>
  )
}
