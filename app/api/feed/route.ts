import { db } from "@/lib/db"
import { NextResponse } from "next/server"

export interface FeedRow {
  id: number
  timestamp: string
  method: string
  path: string
  model: string | null
  status_code: number | null
  latency_ms: number | null
  tokens_out: number | null
  tokens_per_sec: number | null
  duration_load_ms: number | null
  duration_prompt_ms: number | null
  duration_eval_ms: number | null
  response_preview: string | null
}

export async function GET() {
  try {
    const rows = db
      .prepare(
        `SELECT
          id,
          timestamp,
          method,
          path,
          model,
          status_code,
          latency_ms,
          tokens_out,
          tokens_per_sec,
          duration_load_ms,
          duration_prompt_ms,
          duration_eval_ms,
          response_preview
        FROM requests
        ORDER BY timestamp DESC
        LIMIT 100`
      )
      .all() as FeedRow[]

    return NextResponse.json(rows)
  } catch (error) {
    console.error("[feed] query error:", error)
    return NextResponse.json({ error: "Failed to fetch feed" }, { status: 500 })
  }
}
