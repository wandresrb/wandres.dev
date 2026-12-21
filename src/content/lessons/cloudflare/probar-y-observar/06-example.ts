import { env, SELF } from "cloudflare:test";
import { expect, it } from "vitest";

it("el cron deja su latido", async () => {
  const r = await SELF.scheduled({ cron: "0 8 * * *" });
  expect(r.outcome).toBe("ok");
  expect(await env.KV.get("cron:ultimo-ok")).not.toBeNull();
});
