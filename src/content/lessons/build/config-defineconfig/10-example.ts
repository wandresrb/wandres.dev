// vite.config.base.ts
import { defineConfig } from "vite"

export const base = defineConfig({
  build: { sourcemap: true },
  resolve: { dedupe: ["react", "react-dom"] },
})

// apps/web/vite.config.ts
import { defineConfig, mergeConfig } from "vite"
import { base } from "../../vite.config.base"

export default mergeConfig(
  base,
  defineConfig({
    server: { port: 5180 },
  }),
)
