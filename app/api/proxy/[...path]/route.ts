const OLLAMA_BASE = process.env.OLLAMA_BASE_URL || "http://localhost:11434";

async function proxy(request: Request, { params }: { params: Promise<{ path?: string[] }> }) {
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

  try {
    console.log(`[proxy] ${request.method} ${url.toString()}`);

    const upstreamRes = await fetch(url, {
      method: request.method,
      headers,
      body: request.body,
      // @ts-expect-error - duplex option required for streaming bodies
      duplex: "half",
    });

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
