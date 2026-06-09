import { onRequest } from "./functions/[[path]].js";

export default {
  async fetch(request, env, context) {
    return onRequest({
      request,
      env,
      next: () => env.ASSETS.fetch(request),
      waitUntil: (promise) => context.waitUntil(promise),
    });
  },
};
