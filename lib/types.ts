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
