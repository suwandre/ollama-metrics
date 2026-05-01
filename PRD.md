# PRD: ollama-metrics

## Project Goal
Build a hacker-style terminal metrics dashboard for local Ollama usage. Next.js app acts as reverse proxy to localhost:11434, logs all requests, aggregates real-time metrics, and displays them in a cyberpunk cyan CLI UI.

## Scope
- Next.js API route proxy to Ollama daemon
- SQLite persistence for request metadata
- 2-second polling frontend
- Aggregated metrics: latency, tokens, throughput, status
- Terminal aesthetic UI with monospace / cyan accents

## Task List

### [ ] TASK-01: Bootstrap Next.js project with Tailwind + shadcn/ui
**Acceptance Criteria:**
- [ ] `npx shadcn@latest init` with Next.js template completes
- [ ] `pnpm dev` starts without errors
- [ ] `globals.css` contains `@tailwind` directives
- [ ] `components.json` present

### [ ] TASK-02: Configure SQLite schema and connection
**Acceptance Criteria:**
- [ ] `better-sqlite3` installed
- [ ] `src/lib/db.ts` exports `db` instance
- [ ] Table `requests` created: id, timestamp, method, path, model, status_code, latency_ms, tokens_in, tokens_out, tokens_per_sec, duration_load_ms, duration_prompt_ms, duration_eval_ms, error_message
- [ ] Schema auto-initializes on server start

### [ ] TASK-03: Build proxy API route `/api/proxy/[...path]`
**Acceptance Criteria:**
- [ ] Route catches all HTTP methods and paths under `/api/proxy/`
- [ ] Forwards full request (method, headers, body) to `http://localhost:11434/{path}`
- [ ] Returns Ollama response verbatim (status, headers, body stream)
- [ ] Logs basic metadata to console (optional)

### [ ] TASK-04: Intercept and persist request metrics
**Acceptance Criteria:**
- [ ] Proxy reads Ollama JSON response body to extract `model`, `eval_count`, `prompt_eval_count`, `load_duration`, `prompt_eval_duration`, `eval_duration`
- [ ] Calculates latency_ms (wall clock), tokens_out = `eval_count`, tokens_in = `prompt_eval_count`, tok/s = `eval_count / (eval_duration / 1e9)`
- [ ] Inserts row into SQLite `requests` table
- [ ] Non-JSON / streaming responses handled gracefully (skip metrics, no crash)

### [ ] TASK-05: Build `/api/metrics` aggregation endpoint
**Acceptance Criteria:**
- [ ] Returns JSON: totalRequests, successRate, avgLatencyMs, activeRequests (last 30s), avgTokensPerRequest, tokensPerSecond, modelBreakdown[], latencyByModel[], endpointMatrix[], statusDistribution[]
- [ ] `modelBreakdown`: model name, count, percentage
- [ ] `latencyByModel`: model name, avg, median, p95
- [ ] `endpointMatrix`: endpoint path, count, 200s, 400s, 500s
- [ ] Query uses SQL aggregation; response time < 100ms

### [ ] TASK-06: Frontend metrics polling hook
**Acceptance Criteria:**
- [ ] `useMetrics()` hook in `src/hooks/use-metrics.ts`
- [ ] Polls `/api/metrics` every 2000ms via `setInterval`
- [ ] Exposes `data`, `isLoading`, `error`, `refresh()` manual trigger
- [ ] Cleans up interval on unmount

### [ ] TASK-07: Build KPI cards section
**Acceptance Criteria:**
- [ ] Grid of 5 cards: Total Requests, Success Rate %, Avg Latency, Active Requests, Throughput (tok/s)
- [ ] Values bound to `useMetrics()` data
- [ ] Cyan accent borders, monospace numbers
- [ ] Updates live on poll

### [ ] TASK-08: Build live request feed table
**Acceptance Criteria:**
- [ ] Table with columns: Time, Model, Endpoint, Latency, Tokens (out), Tok/s, Load ms, Prompt ms, Eval ms, Status, Response Preview
- [ ] Data source: `SELECT * FROM requests ORDER BY timestamp DESC LIMIT 100`
- [ ] Newest rows at top; auto-updates with poll
- [ ] Response preview truncated to 80 chars; expandable (optional)

### [ ] TASK-09: Build model usage breakdown panel
**Acceptance Criteria:**
- [ ] Horizontal bar per model showing % of total requests
- [ ] Shows raw count next to bar
- [ ] Bars use cyan fill on dark track
- [ ] Sorted by count descending

### [ ] TASK-10: Build latency by model panel
**Acceptance Criteria:**
- [ ] Table or list: Model | Avg ms | Median ms | P95 ms
- [ ] Data from `/api/metrics` latencyByModel
- [ ] Monospace alignment, right-aligned numbers

### [ ] TASK-11: Build token generation stats panel
**Acceptance Criteria:**
- [ ] Shows avg tokens/request across all history
- [ ] Shows tok/s per model
- [ ] Data from `/api/metrics`

### [ ] TASK-12: Build endpoint & status matrix panel
**Acceptance Criteria:**
- [ ] Lists unique endpoints hit (e.g., `/api/generate`, `/api/chat`)
- [ ] Shows total count per endpoint
- [ ] Shows HTTP status distribution (200, 400, 500 counts) per endpoint
- [ ] Compact table layout

### [ ] TASK-13: Build system snapshot header bar
**Acceptance Criteria:**
- [ ] Shows: total requests stored in DB, overall avg latency, active model pills (distinct models in last 24h)
- [ ] Positioned at top of dashboard
- [ ] Compact, single-line where possible

### [ ] TASK-14: Add refresh button + polling indicator
**Acceptance Criteria:**
- [ ] Manual refresh button calls `refresh()` from hook
- [ ] Blinking dot or text when auto-poll is active
- [ ] Shows last updated timestamp

### [ ] TASK-15: Implement terminal cyberpunk theme
**Acceptance Criteria:**
- [ ] Global background `#050505` or near-black
- [ ] Primary accent: cyan `#00f0ff`, secondary: magenta `#ff00aa`
- [ ] Font: `font-mono` everywhere
- [ ] No gradients, no shadows, flat grid layout
- [ ] Status indicators: green dot (success), red dot (error)
- [ ] All dashboard panels laid out in clean CSS grid

## Out of Scope
- Authentication / multi-user support
- Configuration UI for Ollama host (hardcoded localhost:11434)
- Historical graphs over time (time-series charts)
- Export to CSV / external sinks
- WebSocket or SSE streaming (polling only)
- Docker / deployment packaging
- Mobile-responsive layout (desktop-first terminal view)
- Rate limiting on proxy
