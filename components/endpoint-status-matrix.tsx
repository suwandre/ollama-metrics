import { MetricsData } from "@/hooks/use-metrics"

interface EndpointStatusMatrixProps {
  endpointMatrix: MetricsData["endpointMatrix"] | undefined
}

export function EndpointStatusMatrix({ endpointMatrix }: EndpointStatusMatrixProps) {
  const rows = endpointMatrix ?? []

  return (
    <div className="border border-[#00f0ff]/30 overflow-hidden">
      <div className="border-b border-[#00f0ff]/30 bg-[#00f0ff]/5 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#00f0ff]/70">
        Endpoint & Status Matrix
      </div>
      <div className="p-4">
        {rows.length === 0 && (
          <div className="text-sm text-[#00f0ff]/30">No data</div>
        )}
        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-5 gap-2 text-xs uppercase tracking-wider text-[#00f0ff]/50">
            <div>Endpoint</div>
            <div className="text-right">Total</div>
            <div className="text-right text-[#00ff66]">200s</div>
            <div className="text-right text-[#ffcc00]">400s</div>
            <div className="text-right text-[#ff3333]">500s</div>
          </div>
          {rows.map((item) => (
            <div
              key={item.path}
              className="grid grid-cols-5 gap-2 border-b border-[#00f0ff]/10 py-1 text-sm last:border-0"
            >
              <div className="truncate text-[#00f0ff]/80">{item.path}</div>
              <div className="text-right tabular-nums text-[#00f0ff]/80">
                {item.count}
              </div>
              <div className="text-right tabular-nums text-[#00ff66]/80">
                {item.s200}
              </div>
              <div className="text-right tabular-nums text-[#ffcc00]/80">
                {item.s400}
              </div>
              <div className="text-right tabular-nums text-[#ff3333]/80">
                {item.s500}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
