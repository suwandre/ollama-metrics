import { MetricsData } from "@/hooks/use-metrics"

interface TokenStatsProps {
  avgTokens: number | null | undefined
  tps: number | null | undefined
  total: number | null | undefined
}

function StatRow({
  label,
  value,
  unit,
}: {
  label: string
  value: number | null | undefined
  unit: string
}) {
  const display = value == null ? "-" : value

  return (
    <div className="flex items-baseline justify-between border-b border-[#00f0ff]/20 py-2 last:border-b-0">
      <span className="text-xs uppercase tracking-wider text-[#00f0ff]/50">
        {label}
      </span>
      <span className="text-sm text-[#00f0ff]">
        {display}
        {value != null && (
          <span className="ml-1 text-xs text-[#00f0ff]/50">{unit}</span>
        )}
      </span>
    </div>
  )
}

export function TokenStats({ data }: { data: MetricsData | null }) {
  return (
    <div className="border border-[#00f0ff] bg-[#050505] p-4 font-mono">
      <div className="mb-3 text-xs font-bold uppercase tracking-wider text-[#00f0ff]/50">
        Token Generation
      </div>
      <StatRow label="Avg Tokens / Req" value={data?.avgTokensPerRequest} unit="" />
      <StatRow label="Throughput" value={data?.tokensPerSecond} unit="tok/s" />
      <StatRow
        label="Total Tokens Out"
        value={
          data == null
            ? null
            : (data.avgTokensPerRequest ?? 0) * (data.totalRequests ?? 0)
        }
        unit=""
      />
    </div>
  )
}
