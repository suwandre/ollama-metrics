import { db } from "@/lib/db"
import { NextResponse } from "next/server"

function percentile(sorted: number[], p: number): number | null {
  if (sorted.length === 0) return null

  const idx = (p / 100) * (sorted.length - 1)
  const lower = Math.floor(idx)
  const upper = Math.ceil(idx)

  if (lower === upper) return sorted[lower]

  return sorted[lower] + (idx - lower) * (sorted[upper] - sorted[lower])
}

export async function GET() {
  try {
    const totalRow = db.prepare("SELECT COUNT(*) as total FROM requests").get() as
      | { total: number }
      | undefined

    const successRow = db.prepare(`
      SELECT COUNT(CASE WHEN status_code >= 200 AND status_code < 400 THEN 1 END) * 100.0 / CAST(COUNT(*) AS REAL) as rate
      FROM requests
    `).get() as { rate: number } | undefined

    const avgLatRow = db.prepare("SELECT AVG(latency_ms) as avg FROM requests").get() as
      | { avg: number }
      | undefined

    const activeRow = db.prepare(`
      SELECT COUNT(*) as active FROM requests WHERE timestamp > datetime('now', '-30 seconds')
    `).get() as { active: number } | undefined

    const avgTokensRow = db.prepare("SELECT AVG(tokens_out) as avg FROM requests").get() as
      | { avg: number }
      | undefined

    const tpsRow = db.prepare(
      "SELECT AVG(tokens_per_sec) as avg FROM requests WHERE tokens_per_sec IS NOT NULL"
    ).get() as { avg: number } | undefined

    const modelRows = db.prepare(`
      SELECT model, COUNT(*) as count, ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM requests), 2) as percentage
      FROM requests
      WHERE model IS NOT NULL
      GROUP BY model
      ORDER BY count DESC
    `).all() as { model: string; count: number; percentage: number }[]

    const latencyAgg = db.prepare(`
      SELECT model, AVG(latency_ms) as avg, COUNT(*) as count
      FROM requests
      WHERE model IS NOT NULL
      GROUP BY model
      ORDER BY count DESC
    `).all() as { model: string; avg: number; count: number }[]

    const allLatencies = db.prepare(
      "SELECT model, latency_ms FROM requests WHERE model IS NOT NULL AND latency_ms IS NOT NULL"
    ).all() as { model: string; latency_ms: number }[]

    const latencyMap: Record<string, number[]> = {}
    for (const { model, latency_ms } of allLatencies) {
      if (!latencyMap[model]) latencyMap[model] = []
      latencyMap[model].push(latency_ms)
    }

    const latencyByModel = latencyAgg.map((row) => {
      const vals = latencyMap[row.model] || []
      vals.sort((a, b) => a - b)
      return {
        model: row.model,
        avg: Math.round(row.avg),
        median: percentile(vals, 50),
        p95: percentile(vals, 95),
      }
    })

    const endpointRows = db.prepare(`
      SELECT path, COUNT(*) as count,
        COUNT(CASE WHEN status_code >= 200 AND status_code < 300 THEN 1 END) as s200,
        COUNT(CASE WHEN status_code >= 400 AND status_code < 500 THEN 1 END) as s400,
        COUNT(CASE WHEN status_code >= 500 THEN 1 END) as s500
      FROM requests
      GROUP BY path
      ORDER BY count DESC
    `).all() as { path: string; count: number; s200: number; s400: number; s500: number }[]

    const activeModels = db.prepare(`
      SELECT DISTINCT model FROM requests
      WHERE model IS NOT NULL AND timestamp > datetime('now', '-24 hours')
    `).all() as { model: string }[]

    const statusRows = db.prepare(`
      SELECT CASE
        WHEN status_code >= 200 AND status_code < 300 THEN '2xx'
        WHEN status_code >= 300 AND status_code < 400 THEN '3xx'
        WHEN status_code >= 400 AND status_code < 500 THEN '4xx'
        WHEN status_code >= 500 THEN '5xx'
        ELSE 'unknown'
      END as status, COUNT(*) as count
      FROM requests
      GROUP BY status
      ORDER BY count DESC
    `).all() as { status: string; count: number }[]

    return NextResponse.json({
      totalRequests: totalRow?.total ?? 0,
      successRate: successRow?.rate != null ? Math.round(successRow.rate * 100) / 100 : 0,
      avgLatencyMs: avgLatRow?.avg != null ? Math.round(avgLatRow.avg) : 0,
      activeRequests: activeRow?.active ?? 0,
      avgTokensPerRequest: avgTokensRow?.avg != null ? Math.round(avgTokensRow.avg) : 0,
      tokensPerSecond: tpsRow?.avg != null ? Math.round(tpsRow.avg * 100) / 100 : 0,
      modelBreakdown: modelRows.map((r) => ({
        model: r.model,
        count: r.count,
        percentage: r.percentage,
      })),
      latencyByModel,
      endpointMatrix: endpointRows.map((r) => ({
        path: r.path,
        count: r.count,
        s200: r.s200,
        s400: r.s400,
        s500: r.s500,
      })),
      statusDistribution: statusRows.map((r) => ({
        status: r.status,
        count: r.count,
      })),
      activeModels: activeModels.map((r) => ({ model: r.model })),
    })
  } catch (error) {
    console.error("[metrics] aggregation error:", error)
    return NextResponse.json(
      { error: "Failed to aggregate metrics" },
      { status: 500 }
    )
  }
}
