import { MetricsData } from "@/hooks/use-metrics"

interface ModelBreakdownProps {
  breakdown: MetricsData["modelBreakdown"] | undefined
}

export function ModelBreakdown({ breakdown }: ModelBreakdownProps) {
  const sorted = breakdown
    ? [...breakdown].sort((a, b) => b.count - a.count)
    : []

  return (
    <div className="border border-[#00f0ff]/30 overflow-hidden">
      <div className="border-b border-[#00f0ff]/30 bg-[#00f0ff]/5 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#00f0ff]/70">
        Model Usage Breakdown
      </div>
      <div className="p-4">
        {sorted.length === 0 && (
          <div className="text-sm text-[#00f0ff]/30">No data</div>
        )}
        <div className="flex flex-col gap-3">
          {sorted.map((item) => (
            <div key={item.model} className="flex items-center gap-3">
              <div className="w-32 shrink-0 truncate text-sm text-[#00f0ff]/80">
                {item.model}
              </div>
              <div className="relative h-4 flex-1 bg-[#00f0ff]/10">
                <div
                  className="absolute left-0 top-0 h-full bg-[#00f0ff]"
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
              <div className="w-16 shrink-0 text-right text-sm tabular-nums text-[#00f0ff]/70">
                {item.count}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
