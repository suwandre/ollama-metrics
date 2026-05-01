import { MetricsData } from "@/hooks/use-metrics"

interface SystemSnapshotProps {
  data: MetricsData | null
  error: string | null
}

export function SystemSnapshot({ data, error }: SystemSnapshotProps) {
  if (error) {
    return (
      <div className="mb-4 border border-[#ff3333]/30 bg-[#050505] px-4 py-3 font-mono text-xs text-[#ff3333]">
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
    <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-2 border border-[#00f0ff]/20 bg-[#050505] px-4 py-3 font-mono text-xs">
      <div className="flex items-center gap-2">
        <span
          className={`inline-block h-2 w-2 rounded-full ${isOnline ? "bg-[#00ff66] shadow-[0_0_6px_rgba(0,255,102,0.6)]" : "bg-[#ff3333]"}`}
        />
        <span className="font-bold uppercase tracking-wider text-[#00ff66]">
          {isOnline ? "ONLINE" : "OFFLINE"}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span className="uppercase tracking-wider text-[#00f0ff]/50">
          Models
        </span>
        <span className="text-[#00f0ff]/80">
          {modelNames.length > 0
            ? `${modelNames.join(", ")}${extraModels ? ` ${extraModels}` : ""}`
            : "none"}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span className="uppercase tracking-wider text-[#00f0ff]/50">
          Active
        </span>
        <span
          className={`font-bold tabular-nums ${activeRequests > 0 ? "text-[#ffcc00]" : "text-[#00f0ff]/50"}`}
        >
          {activeRequests}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span className="uppercase tracking-wider text-[#00f0ff]/50">
          Total
        </span>
        <span className="font-bold tabular-nums text-[#00f0ff]">
          {totalRequests.toLocaleString()}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span className="uppercase tracking-wider text-[#00f0ff]/50">
          Avg Latency
        </span>
        <span className="font-bold tabular-nums text-[#00f0ff]">
          {avgLatency}ms
        </span>
      </div>
    </div>
  )
}
