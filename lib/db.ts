import Database from "better-sqlite3"
import path from "path"

const DB_PATH = path.join(process.cwd(), "ollama-metrics.db")

let _db: Database.Database | null = null

export function getDb(): Database.Database {
  if (_db) return _db
  _db = new Database(DB_PATH)
  _db.pragma("journal_mode = WAL")

  _db.exec(`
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
      error_message TEXT,
      response_preview TEXT
    )
  `)

  _db.exec(`CREATE INDEX IF NOT EXISTS idx_requests_timestamp ON requests(timestamp)`)
  _db.exec(`CREATE INDEX IF NOT EXISTS idx_requests_model ON requests(model)`)

  return _db
}

process.once('beforeExit', () => {
  if (_db) {
    _db.close()
    _db = null
  }
})

export const db = new Proxy({} as Database.Database, {
  get(_, prop: string | symbol) {
    return getDb()[prop as keyof Database.Database]
  },
})
