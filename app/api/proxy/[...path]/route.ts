import { db } from "@/lib/db";

const OLLAMA_BASE = process.env.OLLAMA_BASE_URL || "http://localhost:11434";

function persistMetrics(data: {
  method: string;
  path: string;
  statusCode: number;
  latencyMs: number;
  model?: string;
  tokensIn?: number;
  tokensOut?: number;
  tokensPerSec?: number;
  durationLoadMs?: number;
  durationPromptMs?: number;
  durationEvalMs?: number;
  responsePreview?: string;
  errorMessage?: string;
}) {
  try {
    const stmt = db.prepare(`
      INSERT INTO requests (
        method, path, model, status_code, latency_ms,
        tokens_in, tokens_out, tokens_per_sec,
        duration_load_ms, duration_prompt_ms, duration_eval_ms,
        error_message,
        response_preview
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(
      data.method,
      data.path,
      data.model ?? null,
      data.statusCode,
      data.latencyMs,
      data.tokensIn ?? null,
      data.tokensOut ?? null,
      data.tokensPerSec ?? null,
      data.durationLoadMs ?? null,
      data.durationPromptMs ?? null,
      data.durationEvalMs ?? null,
      data.errorMessage ?? null,
      data.responsePreview ?? null
    );
  } catch (err) {
    console.error("[metrics] failed to persist:", err);
  }
}

function hasMetricField(json: Record<string, unknown>): boolean {
  const keys = ["tokens_evaluated", "total_duration", "prompt_eval_count", "eval_count", "eval_duration"];
  return keys.some((k) => json[k] != null);
}

function tryExtractMetrics(text: string): Record<string, unknown> | null {
  try {
    const json = JSON.parse(text);
    if (json.model != null && hasMetricField(json)) return json;
  } catch {
    // Not plain JSON
  }

  const lines = text.trim().split("\n");
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i].trim();
    if (!line) continue;
    try {
      const json = JSON.parse(line);
      if (json.model != null && hasMetricField(json)) return json;
    } catch {
      // ignore
    }
  }

  return null;
}

function tryExtractErrorMessage(text: string): string | undefined {
  if (!text) return undefined;
  try {
    const json = JSON.parse(text);
    if (typeof json.error === "string") return json.error;
    if (typeof json.message === "string") return json.message;
  } catch {
    // ignore
  }
  return undefined;
}

async function proxy(
  request: Request,
  { params }: { params: Promise<{ path?: string[] }> }
) {
  const { path: segments } = await params;
  const path = segments ? segments.join("/") : "";

  const originalUrl = new URL(request.url);
  const url = new URL(path, OLLAMA_BASE);
  url.search = originalUrl.search;

  const headers: Record<string, string> = {};
  request.headers.forEach((value, key) => {
    if (key.toLowerCase() === "host") return;
    headers[key] = value;
  });

  const startTime = performance.now();

  try {
    console.log(`[proxy] ${request.method} ${url.toString()}`);

    const body = ['GET', 'HEAD', 'OPTIONS'].includes(request.method) ? undefined : request.body;

    const upstreamRes = await fetch(url, {
      method: request.method,
      headers,
      body,
    });

    const statusCode = upstreamRes.status;

    // Clone the response so we can read the body for metrics extraction
    // while still streaming the original body back to the client
    const clonedRes = upstreamRes.clone();
    const clonedBody = await clonedRes.text();

    const json = tryExtractMetrics(clonedBody);
    const latencyMs = Math.round(performance.now() - startTime);
    const errorMessage = statusCode >= 400 ? tryExtractErrorMessage(clonedBody) : undefined;

    if (json) {
      const evalCount = typeof json.eval_count === "number" ? json.eval_count : 0;
      const promptEvalCount =
        typeof json.prompt_eval_count === "number" ? json.prompt_eval_count : 0;
      const evalDurationNs =
        typeof json.eval_duration === "number" ? json.eval_duration : 0;

      const tokensPerSec =
        evalDurationNs > 0 ? evalCount / (evalDurationNs / 1e9) : 0;

      persistMetrics({
        method: request.method,
        path: "/" + path,
        statusCode,
        latencyMs,
        model: typeof json.model === "string" ? json.model : undefined,
        tokensIn: promptEvalCount,
        tokensOut: evalCount,
        tokensPerSec: Math.round(tokensPerSec * 100) / 100,
        durationLoadMs:
          typeof json.load_duration === "number"
            ? Math.round(json.load_duration / 1e6)
            : undefined,
        durationPromptMs:
          typeof json.prompt_eval_duration === "number"
            ? Math.round(json.prompt_eval_duration / 1e6)
            : undefined,
        durationEvalMs:
          evalDurationNs ? Math.round(evalDurationNs / 1e6) : undefined,
        errorMessage,
        responsePreview: clonedBody.slice(0, 80),
      });
    } else {
      persistMetrics({
        method: request.method,
        path: "/" + path,
        statusCode,
        latencyMs,
        errorMessage,
        responsePreview: clonedBody.slice(0, 80),
      });
    }

    return new Response(upstreamRes.body, {
      status: upstreamRes.status,
      statusText: upstreamRes.statusText,
      headers: upstreamRes.headers,
    });
  } catch (error) {
    console.error("[proxy] error:", error);
    return Response.json(
      { error: "Proxy error", message: (error as Error).message },
      { status: 502 }
    );
  }
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const DELETE = proxy;
export const PATCH = proxy;
export const OPTIONS = proxy;
export const HEAD = proxy;
