import { MetricsData } from "@/hooks/use-metrics"

interface LatencyByModelProps {
  latency: MetricsData["latencyByModel"] | undefined
}

export function LatencyByModel({ latency }: LatencyByModelProps) {
  const rows = latency ?? []

  return (
    <div className="border border-cyan-400/30 overflow-hidden">
      <div className="border-b border-cyan-400/30 bg-cyan-400/5 px-4 py-2 text-xs font-bold uppercase tracking-wider text-cyan-400/80">
        Latency by Model
      </div>
      <div className="p-4">
        {rows.length === 0 && (
          <div className="text-sm text-cyan-400/40">No data</div>
        )}
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-4 gap-2 text-xs uppercase tracking-wider text-cyan-400/60">
            <div>Model</div>
            <div className="text-right">Avg</div>
            <div className="text-right">Median</div>
            <div className="text-right">p95</div>
          </div>
          {rows.map((item) => (
            <div
              key={item.model}
              className="grid grid-cols-4 gap-2 border-b border-cyan-400/10 py-1 text-sm last:border-0"
            >
              <div className="truncate text-cyan-300">{item.model}</div>
              <div className="text-right tabular-nums text-cyan-400/90">
                {item.avg != null ? `${item.avg} ms` : "-"}
              </div>
              <div className="text-right tabular-nums text-cyan-400/90">
                {item.median != null ? `${Math.round(item.median)} ms` : "-"}
              </div>
              <div className="text-right tabular-nums text-cyan-400/90">
                {item.p95 != null ? `${Math.round(item.p95)} ms` : "-"}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
