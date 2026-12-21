// app.config.ts  —  fijar el modo de serializacion explicitamente
import { defineConfig } from "@solidjs/start/config";

export default defineConfig({
  serialization: { mode: "json" },       // sin eval; ideal con CSP estricta
});
