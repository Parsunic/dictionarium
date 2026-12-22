// Cloudflare: static files are served first; only /api/* reaches this.
import { relay } from "../relay.mjs";

export default {
  fetch(request, env) {
    if (new URL(request.url).pathname.startsWith("/api/")) {
      return relay(request, request.headers.get("cf-connecting-ip"));
    }
    return env.ASSETS.fetch(request);
  },
};
