"use client"

import { Pause, Play, RefreshCw } from "lucide-react"

interface RefreshBarProps {
  onRefresh: () => void
  onTogglePolling: () => void
  lastUpdated: Date | null
  isPolling: boolean
}

export function RefreshBar({
  onRefresh,
  onTogglePolling,
  lastUpdated,
  isPolling,
}: RefreshBarProps) {
  const formatted = lastUpdated
    ? lastUpdated.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      })
    : "--:--:--"

  return (
    <div className="mb-4 flex items-center gap-4 border border-[#00f0ff]/20 bg-[#050505] px-4 py-2 font-mono text-xs">
      <button
        type="button"
        onClick={onRefresh}
        className="flex items-center gap-1.5 border border-[#00f0ff]/40 bg-transparent px-2.5 py-1 text-[#00f0ff] transition-colors hover:bg-[#00f0ff]/10 active:bg-[#00f0ff]/20"
      >
        <RefreshCw className="h-3 w-3" />
        <span className="uppercase tracking-wider">REFRESH</span>
      </button>

      <button
        type="button"
        onClick={onTogglePolling}
        className="flex items-center gap-1.5 border border-[#00f0ff]/40 bg-transparent px-2.5 py-1 text-[#00f0ff] transition-colors hover:bg-[#00f0ff]/10 active:bg-[#00f0ff]/20"
      >
        {isPolling ? (
          <Pause className="h-3 w-3" />
        ) : (
          <Play className="h-3 w-3" />
        )}
        <span className="uppercase tracking-wider">
          {isPolling ? "PAUSE POLL" : "RESUME POLL"}
        </span>
      </button>

      <div className="flex items-center gap-2">
        <span
          className={`inline-block h-2 w-2 ${isPolling ? "animate-pulse bg-[#00ff66] shadow-[0_0_6px_rgba(0,255,102,0.6)]" : "bg-[#00f0ff]/30"}`}
        />
        <span className="uppercase tracking-wider text-[#00f0ff]/50">
          {isPolling ? "POLLING" : "PAUSED"}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span className="uppercase tracking-wider text-[#00f0ff]/50">
          Last Update
        </span>
        <span className="tabular-nums text-[#00f0ff]/70">{formatted}</span>
      </div>
    </div>
  )
}
