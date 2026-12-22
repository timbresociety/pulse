// Cloudflare Pages Function: forwards /api/* to the FastAPI backend on Google
// Cloud Run so the browser stays same-origin (VITE_API_URL=/api). Auth is a
// Bearer token header, so no cookie rewriting is needed.
const DEFAULT_API_ORIGIN = "https://pulse-api-988658347444.us-central1.run.app";

export async function onRequest({ request, env }) {
  const url = new URL(request.url);
  const target = new URL(url.pathname + url.search, env.API_ORIGIN || DEFAULT_API_ORIGIN);
  const headers = new Headers(request.headers);
  headers.set("X-Forwarded-Host", url.host);
  headers.set("X-Forwarded-Proto", url.protocol.replace(":", ""));
  const upstream = await fetch(target, {
    method: request.method,
    headers,
    body: ["GET", "HEAD"].includes(request.method) ? undefined : request.body,
    redirect: "manual",
  });
  return new Response(upstream.body, upstream);
}
