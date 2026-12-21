import { defineConfig, loadEnv } from "vite"

export default defineConfig(({ mode }) => {
  // el tercer argumento "" carga TODAS, no solo las VITE_
  const env = loadEnv(mode, process.cwd(), "")
  return {
    define: {
      __API__: JSON.stringify(env.API_URL),
    },
  }
})
