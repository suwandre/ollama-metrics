import { FeedRow } from "@/hooks/use-feed"

interface FeedTableProps {
  rows: FeedRow[]
}

function fmtTime(ts: string): string {
  const d = new Date(ts)
  return d.toLocaleTimeString()
}

function fmtNum(n: number | null): string {
  if (n == null) return "-"
  if (n >= 1000) return `${Math.round(n / 1000)}k`
  return Math.round(n).toString()
}

function StatusBadge({ code }: { code: number | null }) {
  if (code == null) return <span className="text-cyan-400/50">-</span>

  const color =
    code >= 200 && code < 300
      ? "text-emerald-400"
      : code >= 400
        ? "text-red-400"
        : "text-yellow-400"

  return <span className={`font-bold ${color}`}>{code}</span>
}

export function FeedTable({ rows }: FeedTableProps) {
  return (
    <div className="border border-cyan-400/30 overflow-hidden">
      <div className="border-b border-cyan-400/30 bg-cyan-400/5 px-4 py-2 text-xs font-bold uppercase tracking-wider text-cyan-400/80">
        Live Request Feed
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-cyan-400/20 text-xs uppercase tracking-wider text-cyan-400/60">
              <th className="whitespace-nowrap px-3 py-2">Time</th>
              <th className="whitespace-nowrap px-3 py-2">Model</th>
              <th className="whitespace-nowrap px-3 py-2">Endpoint</th>
              <th className="whitespace-nowrap px-3 py-2 text-right">Latency</th>
              <th className="whitespace-nowrap px-3 py-2 text-right">Tokens</th>
              <th className="whitespace-nowrap px-3 py-2 text-right">Tok/s</th>
              <th className="whitespace-nowrap px-3 py-2 text-right">Load</th>
              <th className="whitespace-nowrap px-3 py-2 text-right">Prompt</th>
              <th className="whitespace-nowrap px-3 py-2 text-right">Eval</th>
              <th className="whitespace-nowrap px-3 py-2">Status</th>
              <th className="whitespace-nowrap px-3 py-2">Preview</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={11}
                  className="px-3 py-8 text-center text-cyan-400/40"
                >
                  No requests yet
                </td>
              </tr>
            )}
            {rows.map((r) => (
              <tr
                key={r.id}
                className="border-b border-cyan-400/10 transition-colors hover:bg-cyan-400/5"
              >
                <td className="whitespace-nowrap px-3 py-2 text-cyan-400/80">
                  {fmtTime(r.timestamp)}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-cyan-300">
                  {r.model ?? "-"}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-cyan-400/80">
                  {r.method} {r.path}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums">
                  {fmtNum(r.latency_ms)}ms
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums">
                  {fmtNum(r.tokens_out)}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums">
                  {fmtNum(r.tokens_per_sec)}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums">
                  {fmtNum(r.duration_load_ms)}ms
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums">
                  {fmtNum(r.duration_prompt_ms)}ms
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums">
                  {fmtNum(r.duration_eval_ms)}ms
                </td>
                <td className="whitespace-nowrap px-3 py-2">
                  <StatusBadge code={r.status_code} />
                </td>
                <td className="max-w-[200px] truncate px-3 py-2 text-cyan-400/50">
                  {r.response_preview ?? "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
