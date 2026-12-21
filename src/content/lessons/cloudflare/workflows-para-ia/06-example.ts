import { NonRetryableError } from "cloudflare:workflows";

await step.do("validar lote", async () => {
  if (!event.payload.lote.startsWith("L-")) {
    throw new NonRetryableError("identificador de lote con formato invalido");
  }
});
