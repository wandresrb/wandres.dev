// app.config.ts
import { defineConfig } from "@solidjs/start/config";

export default defineConfig({
  ssr: true,
  experimental: {
    islands: true, // hidratacion parcial: solo las islas reciben JS
  },
});
