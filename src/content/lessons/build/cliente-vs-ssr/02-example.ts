// vite.config.ts: dos objetivos distintos para dos runtimes
export default defineConfig({
  build: { target: "es2022" },        // linea base del navegador (cliente)
  ssr: { target: "node" },            // o "webworker" para el edge
});
