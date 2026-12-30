import { handle } from "./relay.js";

export { DailyCounter } from "./counter.js";

export default {
  fetch: (request, env) => handle(request, env, (url, init) => fetch(url, init), Date.now()),
};
