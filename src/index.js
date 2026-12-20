export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS, GET",
      "Access-Control-Allow-Headers": "Authorization, Content-Type",
      "Access-Control-Max-Age": "86400"
    };

    const json = (data, status = 200) =>
      new Response(JSON.stringify(data), {
        status,
        headers: { ...cors, "Content-Type": "application/json; charset=utf-8" }
      });

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/health") {
      return json({ ok: true, service: "free-ai-api-gateway" });
    }

    if (request.method !== "POST" || url.pathname !== "/v1/chat/completions") {
      return json({ error: { message: "Not found" } }, 404);
    }

    if (!env.API_TOKEN || !env.UPSTREAM_API_KEY || !env.UPSTREAM_BASE_URL) {
      return json({ error: { message: "Worker secrets or variables are not configured" } }, 503);
    }

    if (request.headers.get("Authorization") !== `Bearer ${env.API_TOKEN}`) {
      return json({ error: { message: "Unauthorized" } }, 401);
    }

    const length = Number(request.headers.get("Content-Length") || 0);
    if (length > 1_000_000) {
      return json({ error: { message: "Request body is too large" } }, 413);
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: { message: "Request body must be valid JSON" } }, 400);
    }

    if (!body || !Array.isArray(body.messages)) {
      return json({ error: { message: "The messages array is required" } }, 400);
    }

    const base = env.UPSTREAM_BASE_URL.replace(/\\/+$/, "");
    const upstreamUrl = `${base}/chat/completions`;
    const upstreamBody = {
      ...body,
      ...(env.UPSTREAM_MODEL ? { model: env.UPSTREAM_MODEL } : {})
    };

    try {
      const upstream = await fetch(upstreamUrl, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.UPSTREAM_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(upstreamBody)
      });

      const headers = new Headers(cors);
      headers.set("Content-Type", upstream.headers.get("Content-Type") || "application/json");
      headers.set("Cache-Control", "no-store");

      return new Response(upstream.body, {
        status: upstream.status,
        statusText: upstream.statusText,
        headers
      });
    } catch {
      return json({ error: { message: "Could not reach the upstream AI provider" } }, 502);
    }
  }
};
