import Database from "better-sqlite3"
import path from "path"

const DB_PATH = path.join(process.cwd(), "ollama-metrics.db")

export const db = new Database(DB_PATH)

// Enable WAL mode for better concurrent read performance
db.pragma("journal_mode = WAL")

const CREATE_REQUESTS_TABLE = `
CREATE TABLE IF NOT EXISTS requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  timestamp TEXT NOT NULL DEFAULT (datetime('now')),
  method TEXT NOT NULL,
  path TEXT NOT NULL,
  model TEXT,
  status_code INTEGER,
  latency_ms INTEGER,
  tokens_in INTEGER,
  tokens_out INTEGER,
  tokens_per_sec REAL,
  duration_load_ms INTEGER,
  duration_prompt_ms INTEGER,
  duration_eval_ms INTEGER,
  error_message TEXT
)
`

db.exec(CREATE_REQUESTS_TABLE)

// Create index on timestamp for common query patterns
db.exec(`CREATE INDEX IF NOT EXISTS idx_requests_timestamp ON requests(timestamp)`)
db.exec(`CREATE INDEX IF NOT EXISTS idx_requests_model ON requests(model)`)