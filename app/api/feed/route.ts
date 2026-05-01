import { db } from "@/lib/db"
import { NextResponse } from "next/server"
import { FeedRow } from "@/lib/types"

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
