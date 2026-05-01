import { MetricsData } from "@/hooks/use-metrics"

interface KpiCardProps {
  label: string
  value: number | null | undefined
  unit: string
}

function KpiCard({ label, value, unit }: KpiCardProps) {
  const display = value == null ? "-" : value

  return (
    <div className="border border-[#00f0ff]/30 bg-[#050505] p-4 font-mono">
      <div className="mb-1 text-xs uppercase tracking-wider text-[#00f0ff]/60">
        {label}
      </div>
      <div className="text-2xl text-[#00f0ff]">
        {display}
        {value != null && (
          <span className="ml-1 text-sm text-[#00f0ff]/50">{unit}</span>
        )}
      </div>
    </div>
  )
}

interface KpiCardsProps {
  data: MetricsData | null
}

export function KpiCards({ data }: KpiCardsProps) {
  return (
    <div className="grid grid-cols-5 gap-4">
      <KpiCard label="Total Requests" value={data?.totalRequests} unit="" />
      <KpiCard label="Success Rate" value={data?.successRate} unit="%" />
      <KpiCard label="Avg Latency" value={data?.avgLatencyMs} unit="ms" />
      <KpiCard label="Active Requests" value={data?.activeRequests} unit="" />
      <KpiCard label="Throughput" value={data?.tokensPerSecond} unit="tok/s" />
    </div>
  )
}
