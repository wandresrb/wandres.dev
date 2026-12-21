import { NonRetryableError } from "cloudflare:workflows";

const datos = await step.do(
  "consultar proveedor",
  { retries: { limit: 5, delay: "10 seconds", backoff: "exponential" }, timeout: "1 minute" },
  async () => {
    const r = await fetch(event.payload.url);
    if (r.status === 429) throw new Error("saturado, conviene reintentar");
    return await r.json();
  },
);

await step.do("validar", async () => {
  if (!datos.ok) throw new NonRetryableError("payload invalido");
});
