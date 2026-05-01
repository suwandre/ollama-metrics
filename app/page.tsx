"use client"

import { KpiCards } from "@/components/kpi-cards"
import { useMetrics } from "@/hooks/use-metrics"

export default function Page() {
  const { data, error } = useMetrics()

  return (
    <div className="min-h-svh bg-black p-6 font-mono text-cyan-400">
      <div className="mb-4 text-xs font-bold uppercase tracking-wider text-cyan-400/60">
        ollama metrics // live
      </div>
      {error && <div className="mb-4 text-red-500">Error: {error}</div>}
      <KpiCards data={data} />
    </div>
  )
}
