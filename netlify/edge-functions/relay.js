// Netlify: the relay as an edge function in front of the static site.
import { relay } from "../../relay.mjs";

export default (request, context) => relay(request, context.ip);
export const config = { path: "/api/*" };
