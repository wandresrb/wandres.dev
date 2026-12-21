import { defineConfig } from "vite"

export default defineConfig(({ command, mode, isSsrBuild }) => {
  const isProd = mode === "production"
  return {
    // command vale "serve" en dev y "build" al empaquetar
    define: {
      __DEV__: JSON.stringify(command === "serve"),
    },
    build: {
      sourcemap: !isProd,
      minify: isProd ? "esbuild" : false,
    },
  }
})
