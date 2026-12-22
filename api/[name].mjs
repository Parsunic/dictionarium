// Vercel: the relay as a function at /api/<name>.
import { relay } from "../relay.mjs";

const handle = (request) => relay(request, request.headers.get("x-real-ip"));
export { handle as GET, handle as POST, handle as DELETE, handle as OPTIONS };
