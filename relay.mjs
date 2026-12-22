// Passes /api/* on to the API, so every place that serves this site also
// serves a working API at its own address. Holds no keys or settings. One
// function on the web's Request/Response, shared by every host in this folder.

export const UPSTREAM = "https://verbarium-api-parsa-dane-s-projects.vercel.app";
const PATHS = new Set(["lookup", "complete", "prefs", "session", "note", "health"].map((p) => `/api/${p}`));
const SEND = ["authorization", "content-type", "accept", "access-control-request-method", "access-control-request-headers"];

/** @param {Request} request @param {string | null | undefined} ip the visitor's address, as the host reports it */
export async function relay(request, ip) {
  const url = new URL(request.url);
  if (!PATHS.has(url.pathname)) return json(404, { error: "not_found" });

  const headers = new Headers();
  for (const name of SEND) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }
  // From this host's own pages there is nothing to check; any other page's
  // origin goes along, and the API decides whether it is allowed.
  const origin = request.headers.get("origin");
  if (origin && !sameHost(origin, request, url)) headers.set("origin", origin);
  // So limits count each visitor, not everyone behind this host as one.
  if (ip) headers.set("x-relayed-for", ip);

  const hasBody = request.method !== "GET" && request.method !== "HEAD" && request.method !== "OPTIONS";
  let answer;
  try {
    answer = await fetch(UPSTREAM + url.pathname + url.search, {
      method: request.method,
      headers,
      body: hasBody ? await request.arrayBuffer() : undefined,
      redirect: "manual",
      signal: request.signal,
    });
  } catch {
    return json(502, { error: "unavailable" });
  }
  const out = new Headers(answer.headers);
  // fetch() has already unpacked the body, so these no longer describe it.
  for (const name of ["content-encoding", "content-length", "transfer-encoding", "connection"]) out.delete(name);
  return new Response(answer.body, { status: answer.status, headers: out });
}

function sameHost(origin, request, url) {
  try {
    const host = new URL(origin).host;
    return host === url.host || host === request.headers.get("host");
  } catch {
    return false;
  }
}

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}
