import { handle } from "@astrojs/cloudflare/handler";
import type { RuntimeEnv } from "@api/env";
import { withRequestUrl } from "@api/request-url";

export { UserHub as LiveHub } from "@api/user-hub";

export default {
  fetch: (...args: Parameters<typeof handle>) =>
    withRequestUrl(args[0].url, () => handle(...args)),
  async scheduled(
    _controller: unknown,
    env: RuntimeEnv,
    ctx: { waitUntil(promise: Promise<unknown>): void },
  ) {
    const [{ syncInvalidations }, { exerciseContent }] = await Promise.all([
      import("@api/invalidation-sync"),
      import("@api/exercise-catalog"),
    ]);
    ctx.waitUntil(
      syncInvalidations(env.DB, exerciseContent).then(
        (result) => console.log("invalidations_synced", result),
        (error) => {
          console.error("invalidations_sync_failed", error);
          throw error;
        },
      ),
    );
  },
};
