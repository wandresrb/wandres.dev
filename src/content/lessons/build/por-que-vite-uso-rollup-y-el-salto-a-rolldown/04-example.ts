// Tu vite.config no cambia: la interfaz de Rollup se conserva
export default defineConfig({
  plugins: [/* los plugins de Rollup existentes siguen funcionando */],
  build: { target: "es2022" },
});
