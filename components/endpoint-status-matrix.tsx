import { MetricsData } from "@/hooks/use-metrics"

interface EndpointStatusMatrixProps {
  endpointMatrix: MetricsData["endpointMatrix"] | undefined
}

export function EndpointStatusMatrix({ endpointMatrix }: EndpointStatusMatrixProps) {
  const rows = endpointMatrix ?? []

  return (
    <div className="border border-cyan-400/30 overflow-hidden">
      <div className="border-b border-cyan-400/30 bg-cyan-400/5 px-4 py-2 text-xs font-bold uppercase tracking-wider text-cyan-400/80">
        Endpoint & Status Matrix
      </div>
      <div className="p-4">
        {rows.length === 0 && (
          <div className="text-sm text-cyan-400/40">No data</div>
        )}
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-5 gap-2 text-xs uppercase tracking-wider text-cyan-400/60">
            <div>Endpoint</div>
            <div className="text-right">Total</div>
            <div className="text-right text-emerald-400">200s</div>
            <div className="text-right text-yellow-400">400s</div>
            <div className="text-right text-red-400">500s</div>
          </div>
          {rows.map((item) => (
            <div
              key={item.path}
              className="grid grid-cols-5 gap-2 border-b border-cyan-400/10 py-1 text-sm last:border-0"
            >
              <div className="truncate text-cyan-300">{item.path}</div>
              <div className="text-right tabular-nums text-cyan-400/90">
                {item.count}
              </div>
              <div className="text-right tabular-nums text-emerald-400/90">
                {item.s200}
              </div>
              <div className="text-right tabular-nums text-yellow-400/90">
                {item.s400}
              </div>
              <div className="text-right tabular-nums text-red-400/90">
                {item.s500}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
