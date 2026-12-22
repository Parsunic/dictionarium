// Deno Deploy: entry point. Serves the built files plus /api/*.
import { relay } from "../relay.mjs";

const ROOT = new URL("../", import.meta.url);
const TYPES = {
  html: "text/html; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  css: "text/css; charset=utf-8",
  svg: "image/svg+xml",
  woff2: "font/woff2",
  woff: "font/woff",
};

Deno.serve(async (request, info) => {
  const { pathname } = new URL(request.url);
  if (pathname.startsWith("/api/")) return relay(request, info.remoteAddr?.hostname);
  // Only the site itself: its page, its icons and its assets folder.
  const path = pathname === "/" ? "index.html" : pathname.slice(1);
  if (!/^(assets\/)?[\w-][\w.-]*\.(html|js|css|svg|woff2?)$/.test(path)) return new Response("Not found", { status: 404 });
  try {
    const body = await Deno.readFile(new URL(path, ROOT));
    return new Response(body, {
      headers: {
        "content-type": TYPES[path.split(".").pop()],
        "cache-control": path.startsWith("assets/") ? "public, max-age=31536000, immutable" : "no-cache",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
});
