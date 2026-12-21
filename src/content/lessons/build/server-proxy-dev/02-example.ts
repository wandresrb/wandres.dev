import { defineConfig } from "vite"

export default defineConfig({
  server: {
    proxy: {
      // string corto: /api se reenvia a http://localhost:8080/api
      "/api": "http://localhost:8080",
      // objeto: control total
      "/v2": {
        target: "https://backend.internal",
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/v2/, ""),
      },
      // websockets
      "/socket": {
        target: "ws://localhost:5174",
        ws: true,
      },
      // clave como expresion regular
      "^/legacy/.*": {
        target: "http://localhost:9000",
        changeOrigin: true,
      },
    },
  },
})
