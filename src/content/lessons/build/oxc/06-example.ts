// En Vite 8, Rolldown se apoya en Oxc por debajo, sin que lo configures
export default defineConfig({
  // tu configuracion no cambia: Oxc y Rolldown trabajan bajo el capo
  build: { target: "es2022" },
});
