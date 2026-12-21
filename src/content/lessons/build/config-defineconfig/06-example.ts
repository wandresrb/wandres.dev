import { defineConfig } from "vite"

export default defineConfig(async ({ mode }) => {
  // await de cualquier cosa: leer del disco, un fetch de flags, etc.
  const flags = await import("./config/flags.js").then((m) => m.load(mode))
  return {
    define: {
      __FLAGS__: JSON.stringify(flags),
    },
  }
})
