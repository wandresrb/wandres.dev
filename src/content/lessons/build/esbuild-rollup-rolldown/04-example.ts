// Tu vite.config.ts no cambia: la interfaz de Rollup se conserva
export default defineConfig({
  plugins: [/* plugins de Rollup existentes siguen funcionando */],
  build: { target: "es2022" },
});
